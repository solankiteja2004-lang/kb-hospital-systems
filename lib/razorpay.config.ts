import Razorpay from "razorpay";

/**
 * Retrieves the Razorpay Public Key ID from environment variables.
 */
export const getRazorpayKeyId = (): string => {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
};

/**
 * Retrieves the Razorpay Secret Key from environment variables.
 */
export const getRazorpayKeySecret = (): string => {
  return process.env.RAZORPAY_KEY_SECRET || "";
};

/**
 * Checks if live/registered Razorpay API credentials are configured in environment.
 */
export const isRazorpayConfigured = (): boolean => {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();
  return Boolean(keyId && keySecret && !keyId.includes("KBHospitalKey"));
};

/**
 * Razorpay SDK Singleton Instance
 */
export const razorpayInstance = new Razorpay({
  key_id: getRazorpayKeyId() || "rzp_test_KBHospitalKey",
  key_secret: getRazorpayKeySecret() || "rzp_test_KBHospitalSecretKey123",
});
