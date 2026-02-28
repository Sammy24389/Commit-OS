"use client";

import { useState } from "react";
import { X, CreditCard, ShieldCheck, Loader2 } from "lucide-react";

interface MockPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (reference: string) => void;
  amount: number;
  email: string;
}

export default function MockPaymentModal({ isOpen, onClose, onSuccess, amount, email }: MockPaymentModalProps) {
  const [step, setStep] = useState<"details" | "processing">("details");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  if (!isOpen) return null;

  const handlePay = () => {
    setStep("processing");
    setTimeout(() => {
      onSuccess(`MOCK_REF_${Date.now()}`);
      setStep("details");
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1c1c24] border border-zinc-800 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-white font-bold">Secure Checkout</h3>
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Mock Payment System</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors text-zinc-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {step === "details" ? (
            <>
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider mb-1">Total Amount</p>
                  <p className="text-2xl font-bold text-white">${amount.toFixed(2)}</p>
                </div>
                <div className="text-right text-zinc-500 text-xs">
                  <p>{email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-amber-200 text-xs flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="font-bold">INVESTOR / TEST MODE</p>
                  </div>
                  <div className="space-y-1 ml-6">
                    <p>Use these credentials for testing:</p>
                    <p><strong>Card:</strong> <code className="bg-amber-500/20 px-1 rounded">4242 4242 4242 4242</code></p>
                    <p><strong>Expiry:</strong> <code className="bg-amber-500/20 px-1 rounded">12 / 26</code></p>
                    <p><strong>CVV:</strong> <code className="bg-amber-500/20 px-1 rounded">123</code></p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5 ml-1">Card Number</label>
                    <input 
                      type="text" 
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      maxLength={19}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5 ml-1">Expiry Date</label>
                      <input 
                        type="text" 
                        placeholder="MM / YY"
                        value={expiry}
                        onChange={e => setExpiry(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-400 mb-1.5 ml-1">CVV</label>
                      <input 
                        type="text" 
                        placeholder="123"
                        value={cvv}
                        onChange={e => setCvv(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={handlePay}
                disabled={!cardNumber || !expiry || !cvv}
                className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:grayscale text-black font-bold py-4 rounded-2xl transition-all shadow-lg shadow-amber-500/20"
              >
                Pay ${amount.toFixed(2)}
              </button>
            </>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-amber-500/20 rounded-full animate-spin border-t-amber-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-amber-500" />
                </div>
              </div>
              <div>
                <h4 className="text-white font-bold text-lg">Authorizing Payment...</h4>
                <p className="text-zinc-500 text-sm max-w-[200px] mx-auto">Please do not refresh the page or close this window.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-zinc-900/30 border-t border-zinc-800 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.1em]">Secured by Commit-OS Mock Engine</span>
        </div>
      </div>
    </div>
  );
}
