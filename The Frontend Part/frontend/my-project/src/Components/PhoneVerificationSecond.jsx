import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const PhoneVerification = () => {
    const [phoneNumber, setPhoneNumber] = useState("");
    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const navigate = useNavigate(); 

    const sendOtp = async () => {
        if (!phoneNumber) {
            setMessage("Phone number cannot be empty");
            return;
        }

        setIsLoading(true);
        try {
            await axios.post("http://localhost:8080/api/docker/twilio/send-otp", { phone: phoneNumber });
            setIsOtpSent(true);
            setMessage(`OTP sent to ${phoneNumber}`);
            setAttempts(0);
        } catch (error) {
            setMessage(error.response?.data || "Error sending OTP");
        } finally {
            setIsLoading(false);
        }
    };

    const verifyOtp = async () => {
        if (!otp) {
            setMessage("OTP cannot be empty");
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post("http://localhost:8080/api/docker/twilio/verify-otp", { phone: phoneNumber, otp });

            if (response.status === 200 && response.data.includes("Phone verified successfully")) {
                setMessage("Phone number verified! Redirecting to profile...");
               localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
     setUser(data.user);
                
                setTimeout(() => {
       
                    navigate("/profile");
                }, 2000);
            } else {
                setAttempts(attempts + 1);
                if (attempts >= 2) {
                    setMessage("Incorrect OTP. Resending a new OTP...");
                    setOtp("");
                    sendOtp(); 
                } else {
                    setMessage("Invalid OTP. Try again.");
                }
            }
        } catch (error) {
            setMessage("Error verifying OTP");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-sm">
                <h2 className="text-2xl font-semibold text-center mb-6">Phone Verification</h2>
                {!isOtpSent ? (
                    <div>
                        <PhoneInput
                            country={"us"}
                            value={phoneNumber}
                            onChange={(value) => setPhoneNumber("+" + value.replace(/\D/g, ""))}
                            inputClass="w-full p-3 border border-gray-300 rounded-lg"
                            containerClass="w-full"
                        />
                        <button onClick={sendOtp} className="w-full bg-blue-500 text-white py-3 rounded-lg mt-4">
                            {isLoading ? "Sending..." : "Send OTP"}
                        </button>
                    </div>
                ) : (
                    <div>
                        <input
                            type="text"
                            placeholder="Enter OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg mt-4"
                        />
                        <button onClick={verifyOtp} className="w-full bg-blue-500 text-white py-3 rounded-lg mt-4">
                            {isLoading ? "Verifying..." : "Verify OTP"}
                        </button>
                        {message.includes("Invalid OTP") && (
                            <button onClick={sendOtp} className="w-full bg-gray-500 text-white py-3 rounded-lg mt-2">
                                Resend OTP
                            </button>
                        )}
                    </div>
                )}
                <p className={`mt-4 text-center text-lg font-small ${message.includes("Error") || message.includes("Invalid") ? "text-red-500" : "text-blue-500"}`}>
                    {message}
                </p>
            </div>
        </div>
    );
};

export default PhoneVerification;
