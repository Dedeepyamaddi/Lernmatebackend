import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Resource from "../models/Resource.js";

// Check if user can download (trial or paid)
export const checkDownloadEligibility = async (req, res) => {
  try {
    const { userId, resourceId } = req.body;
    
    const user = await User.findById(userId);
    const resource = await Resource.findById(resourceId);
    
    if (!user || !resource) {
      return res.status(404).json({ message: "User or resource not found" });
    }

    // If resource is free, allow download
    if (!resource.isPremium || resource.price === 0) {
      return res.json({ 
        canDownload: true, 
        reason: "free_resource",
        trialInfo: {
          used: user.trialDownloadsUsed,
          limit: user.trialDownloadsLimit,
          remaining: user.trialDownloadsLimit - user.trialDownloadsUsed
        }
      });
    }

    // If user is subscribed, allow download
    if (user.isSubscribed && user.subscriptionExpiry > new Date()) {
      return res.json({ 
        canDownload: true, 
        reason: "subscribed",
        trialInfo: {
          used: user.trialDownloadsUsed,
          limit: user.trialDownloadsLimit,
          remaining: user.trialDownloadsLimit - user.trialDownloadsUsed
        }
      });
    }

    // Check trial downloads
    if (user.trialDownloadsUsed < user.trialDownloadsLimit) {
      return res.json({ 
        canDownload: true, 
        reason: "trial",
        trialInfo: {
          used: user.trialDownloadsUsed,
          limit: user.trialDownloadsLimit,
          remaining: user.trialDownloadsLimit - user.trialDownloadsUsed
        }
      });
    }

    // User needs to pay
    return res.json({ 
      canDownload: false, 
      reason: "payment_required",
      resourcePrice: resource.price,
      trialInfo: {
        used: user.trialDownloadsUsed,
        limit: user.trialDownloadsLimit,
        remaining: 0
      }
    });

  } catch (error) {
    console.error("Error checking download eligibility:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Process payment for resource download
export const processPayment = async (req, res) => {
  try {
    const { userId, resourceId, paymentMethod, amount, paymentDetails } = req.body;
    
    const user = await User.findById(userId);
    const resource = await Resource.findById(resourceId);
    
    if (!user || !resource) {
      return res.status(404).json({ message: "User or resource not found" });
    }

    // Validate payment amount
    if (amount !== resource.price) {
      return res.status(400).json({ message: "Invalid payment amount" });
    }

    // Validate payment details based on method
    if (!paymentDetails) {
      return res.status(400).json({ message: "Payment details are required" });
    }

    let validationError = null;
    switch (paymentMethod) {
      case 'phonepe':
      case 'googlepay':
        if (!paymentDetails.upiId || !paymentDetails.name) {
          validationError = "UPI ID and name are required";
        } else if (!paymentDetails.upiId.includes('@')) {
          validationError = "Invalid UPI ID format";
        }
        break;
      case 'card':
        if (!paymentDetails.cardNumber || !paymentDetails.expiryDate || 
            !paymentDetails.cvv || !paymentDetails.cardholderName) {
          validationError = "All card details are required";
        } else if (paymentDetails.cardNumber.length < 16) {
          validationError = "Invalid card number";
        } else if (paymentDetails.cvv.length < 3) {
          validationError = "Invalid CVV";
        }
        break;
      default:
        validationError = "Invalid payment method";
    }

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    // Create payment record with payment details
    const payment = new Payment({
      user: userId,
      resource: resourceId,
      amount: amount,
      paymentMethod: paymentMethod,
      status: "pending",
      description: `Payment for ${resource.title}`,
      paymentGateway: paymentMethod === "phonepe" ? "PhonePe" : 
                     paymentMethod === "googlepay" ? "Google Pay" : "Card",
      metadata: {
        paymentDetails: {
          // Store masked/encrypted payment details
          upiId: paymentMethod === 'phonepe' || paymentMethod === 'googlepay' 
            ? `${paymentDetails.upiId.split('@')[0]}***@${paymentDetails.upiId.split('@')[1]}`
            : undefined,
          name: paymentDetails.name || paymentDetails.cardholderName,
          cardLastFour: paymentMethod === 'card' 
            ? paymentDetails.cardNumber.slice(-4)
            : undefined,
          cardType: paymentMethod === 'card' 
            ? getCardType(paymentDetails.cardNumber)
            : undefined
        }
      }
    });

    await payment.save();

    // Simulate payment processing (in real app, integrate with payment gateway)
    // For demo purposes, we'll simulate a successful payment
    setTimeout(async () => {
      payment.status = "completed";
      payment.transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await payment.save();

      // Update resource download count
      resource.downloads += 1;
      await resource.save();
    }, 2000);

    res.json({ 
      success: true, 
      message: "Payment processed successfully",
      paymentId: payment._id,
      transactionId: payment.transactionId
    });

  } catch (error) {
    console.error("Error processing payment:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Helper function to determine card type
const getCardType = (cardNumber) => {
  const firstDigit = cardNumber.charAt(0);
  const firstTwoDigits = parseInt(cardNumber.substring(0, 2));
  const firstFourDigits = parseInt(cardNumber.substring(0, 4));

  if (firstDigit === '4') return 'Visa';
  if (firstTwoDigits >= 51 && firstTwoDigits <= 55) return 'Mastercard';
  if (firstFourDigits >= 2221 && firstFourDigits <= 2720) return 'Mastercard';
  if (firstTwoDigits === 34 || firstTwoDigits === 37) return 'American Express';
  if (firstFourDigits === 6011 || (firstTwoDigits >= 64 && firstTwoDigits <= 65)) return 'Discover';
  if (firstFourDigits >= 2200 && firstFourDigits <= 2204) return 'MIR';
  
  return 'Unknown';
};

// Use trial download
export const useTrialDownload = async (req, res) => {
  try {
    const { userId, resourceId } = req.body;
    
    const user = await User.findById(userId);
    const resource = await Resource.findById(resourceId);
    
    if (!user || !resource) {
      return res.status(404).json({ message: "User or resource not found" });
    }

    // Check if user has trial downloads remaining
    if (user.trialDownloadsUsed >= user.trialDownloadsLimit) {
      return res.status(400).json({ message: "No trial downloads remaining" });
    }

    // Increment trial downloads used
    user.trialDownloadsUsed += 1;
    await user.save();

    // Update resource download count
    resource.downloads += 1;
    await resource.save();

    res.json({ 
      success: true, 
      message: "Trial download used successfully",
      trialInfo: {
        used: user.trialDownloadsUsed,
        limit: user.trialDownloadsLimit,
        remaining: user.trialDownloadsLimit - user.trialDownloadsUsed
      }
    });

  } catch (error) {
    console.error("Error using trial download:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get user's payment history
export const getPaymentHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const payments = await Payment.find({ user: userId })
      .populate('resource', 'title description')
      .sort({ createdAt: -1 });

    res.json(payments);

  } catch (error) {
    console.error("Error fetching payment history:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get user's trial information
export const getTrialInfo = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      trialDownloadsUsed: user.trialDownloadsUsed,
      trialDownloadsLimit: user.trialDownloadsLimit,
      remaining: user.trialDownloadsLimit - user.trialDownloadsUsed,
      isSubscribed: user.isSubscribed,
      subscriptionExpiry: user.subscriptionExpiry
    });

  } catch (error) {
    console.error("Error fetching trial info:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
