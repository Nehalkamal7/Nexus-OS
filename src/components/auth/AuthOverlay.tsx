import React, { useState } from "react";
import {
  X,
  Lock,
  Mail,
  User,
  Building2,
  Globe,
  CheckCircle2,
  Shield,
  Key,
  Users,
  ArrowRight,
  Sparkles,
  CreditCard,
  Briefcase,
} from "lucide-react";
import { AuthScreenType } from "../../types";

interface AuthOverlayProps {
  screen?: AuthScreenType;
  onClose: () => void;
  onSelectScreen?: (screen: AuthScreenType) => void;
}

export const AuthOverlay: React.FC<AuthOverlayProps> = ({
  screen = "login",
  onClose,
  onSelectScreen,
}) => {
  if (screen === "none") return null;

  // Onboarding Wizard State
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [companyName, setCompanyName] = useState("Vanguard Systems");
  const [currency, setCurrency] = useState("USD ($)");
  const [timezone, setTimezone] = useState("UTC-05:00 (EST - New York)");
  const [invitedEmail, setInvitedEmail] = useState("");
  const [invitedList, setInvitedList] = useState<string[]>(["m.chen@vanguard.io", "s.jenkins@vanguard.io"]);
  const [selectedPlan, setSelectedPlan] = useState<"Pro" | "Enterprise">("Enterprise");

  const [otpCode, setOtpCode] = useState(["4", "8", "1", "9", "2", "0"]);

  const handleAddInvite = () => {
    if (invitedEmail && !invitedList.includes(invitedEmail)) {
      setInvitedList([...invitedList, invitedEmail]);
      setInvitedEmail("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#393E46]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-lg overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#929AAB] hover:text-[#393E46] rounded-xl hover:bg-[#F7F7F7] transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 border-b border-[#E5E5E5] bg-[#F7F7F7] flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#393E46] text-white flex items-center justify-center text-sm font-bold shadow-nexus-sm">
            NX
          </div>
          <div>
            <h2 className="text-base font-bold text-[#393E46]">NexusOS Workspace Governance</h2>
            <p className="text-xs text-[#929AAB]">Enterprise Single Sign-On & Access Management</p>
          </div>
        </div>

        {/* Modal Body depending on screen */}
        <div className="p-6">
          {/* LOGIN SCREEN */}
          {screen === "login" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#393E46]">Welcome back to NexusOS</h3>
                <p className="text-xs text-[#929AAB]">Enter your SSO credentials to access your organization.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#393E46] block mb-1">Work Email</label>
                  <div className="flex items-center gap-2 p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs">
                    <Mail className="w-4 h-4 text-[#929AAB]" />
                    <input
                      type="email"
                      defaultValue="a.vance@acmeglobal.com"
                      className="w-full bg-transparent border-none focus:outline-none text-[#393E46]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-semibold text-[#393E46]">Password</label>
                    <button
                      onClick={() => onSelectScreen?.("forgot_password")}
                      className="text-xs text-[#2563EB] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs">
                    <Lock className="w-4 h-4 text-[#929AAB]" />
                    <input
                      type="password"
                      defaultValue="••••••••••••"
                      className="w-full bg-transparent border-none focus:outline-none text-[#393E46]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-[#393E46] cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-[#E5E5E5]" />
                    <span>Remember device for 30 days</span>
                  </label>
                </div>
              </div>

              <button
                onClick={() => {
                  alert("Authenticated successfully!");
                  onClose();
                }}
                className="w-full py-2.5 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35] transition-colors shadow-nexus-sm"
              >
                Sign In with SSO / SAML
              </button>

              <div className="text-center pt-2 border-t border-[#E5E5E5] text-xs text-[#929AAB]">
                Need a workspace?{" "}
                <button onClick={() => onSelectScreen?.("register")} className="text-[#2563EB] font-semibold hover:underline">
                  Create an Organization
                </button>
              </div>
            </div>
          )}

          {/* REGISTER SCREEN */}
          {screen === "register" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#393E46]">Create NexusOS Workspace</h3>
                <p className="text-xs text-[#929AAB]">Provision your isolated tenant with zero setup delays.</p>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#393E46] block mb-1">Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Sarah Vance"
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#393E46] block mb-1">Company Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Acme Corp"
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#393E46] block mb-1">Work Email</label>
                  <input
                    type="email"
                    placeholder="s.vance@company.com"
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#393E46] block mb-1">Master Password</label>
                  <input
                    type="password"
                    placeholder="At least 12 characters"
                    className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={() => onSelectScreen?.("verify_email")}
                className="w-full py-2.5 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35] transition-colors shadow-nexus-sm"
              >
                Continue to Email Verification
              </button>

              <div className="text-center pt-2 text-xs text-[#929AAB]">
                Already have an account?{" "}
                <button onClick={() => onSelectScreen?.("login")} className="text-[#2563EB] font-semibold hover:underline">
                  Log In
                </button>
              </div>
            </div>
          )}

          {/* TWO FACTOR AUTH (2FA) */}
          {screen === "two_factor" && (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#393E46]">Two-Factor Authentication</h3>
                <p className="text-xs text-[#929AAB]">Enter the 6-digit code from your authenticator app.</p>
              </div>

              <div className="flex justify-center gap-2 py-2">
                {otpCode.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const newCode = [...otpCode];
                      newCode[idx] = e.target.value;
                      setOtpCode(newCode);
                    }}
                    className="w-10 h-12 text-center text-lg font-bold bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-[#393E46] focus:border-[#393E46] focus:outline-none"
                  />
                ))}
              </div>

              <button
                onClick={() => {
                  alert("2FA Verified!");
                  onClose();
                }}
                className="w-full py-2.5 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35] transition-colors"
              >
                Verify & Log In
              </button>
            </div>
          )}

          {/* EMAIL VERIFY */}
          {screen === "verify_email" && (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center mx-auto">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#393E46]">Verify your Work Email</h3>
                <p className="text-xs text-[#929AAB]">We sent a verification link and security code to your email.</p>
              </div>

              <button
                onClick={() => onSelectScreen?.("onboarding")}
                className="w-full py-2.5 bg-[#16A34A] text-white rounded-xl text-xs font-bold hover:bg-[#15803D] transition-colors"
              >
                Confirm Verification & Start Onboarding
              </button>
            </div>
          )}

          {/* ORG INVITATION */}
          {screen === "org_invitation" && (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#393E46] text-white flex items-center justify-center mx-auto font-bold">
                AG
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#393E46]">Invitation to Acme Global HQ</h3>
                <p className="text-xs text-[#929AAB]">Alexander Vance has invited you to join as Chief Technology Officer.</p>
              </div>

              <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] text-left space-y-1">
                <div className="font-semibold">Workspace Access Granted:</div>
                <div className="text-[11px] text-[#929AAB]">• Full access to Projects, CRM, Finance & NOVA AI</div>
                <div className="text-[11px] text-[#929AAB]">• Enterprise Single Sign-On (SAML 2.0)</div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={onClose}
                  className="w-1/2 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold hover:bg-[#E5E5E5]"
                >
                  Decline
                </button>
                <button
                  onClick={() => {
                    alert("Invitation Accepted!");
                    onClose();
                  }}
                  className="w-1/2 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold hover:bg-[#2A2E35]"
                >
                  Accept Invitation
                </button>
              </div>
            </div>
          )}

          {/* 5-STEP COMPANY ONBOARDING WIZARD */}
          {screen === "onboarding" && (
            <div className="space-y-4">
              {/* Step indicator */}
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                <div className="text-xs font-bold text-[#393E46]">
                  Step {onboardingStep} of 5 — Onboarding Wizard
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div
                      key={s}
                      className={`w-4 h-1.5 rounded-full ${
                        s <= onboardingStep ? "bg-[#393E46]" : "bg-[#E5E5E5]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Step 1: Company Profile */}
              {onboardingStep === 1 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#393E46]">Company Identity & Logo</h4>
                  <div>
                    <label className="text-xs font-semibold text-[#393E46] block mb-1">Company / Workspace Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Industry */}
              {onboardingStep === 2 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#393E46]">Business Type & Scale</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {["Enterprise SaaS", "Financial Services", "Healthcare & Bio Tech", "E-Commerce & Supply Chain"].map((type, i) => (
                      <button
                        key={i}
                        className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#393E46] rounded-xl text-left font-medium text-[#393E46]"
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Timezone & Currency */}
              {onboardingStep === 3 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#393E46]">Timezone & Billing Currency</h4>
                  <div>
                    <label className="text-xs font-semibold text-[#393E46] block mb-1">Currency Token</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46]"
                    >
                      <option>USD ($)</option>
                      <option>EUR (€)</option>
                      <option>GBP (£)</option>
                      <option>JPY (¥)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Step 4: Invite Team */}
              {onboardingStep === 4 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#393E46]">Invite Executive & Engineering Team</h4>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={invitedEmail}
                      onChange={(e) => setInvitedEmail(e.target.value)}
                      placeholder="teammate@company.com"
                      className="flex-1 p-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl text-xs text-[#393E46]"
                    />
                    <button
                      onClick={handleAddInvite}
                      className="px-3 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {invitedList.map((em, i) => (
                      <div key={i} className="p-1.5 bg-[#F7F7F7] rounded-lg text-xs text-[#393E46] flex justify-between">
                        <span>{em}</span>
                        <span className="text-[#16A34A] font-semibold">Invited</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Plan */}
              {onboardingStep === 5 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-[#393E46]">Choose Subscription Tier</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div
                      onClick={() => setSelectedPlan("Pro")}
                      className={`p-3 rounded-2xl border cursor-pointer ${
                        selectedPlan === "Pro" ? "border-[#393E46] bg-[#F7F7F7]" : "border-[#E5E5E5]"
                      }`}
                    >
                      <div className="font-bold text-[#393E46]">Pro Tier</div>
                      <div className="text-sm font-bold mt-1">$49 / user</div>
                    </div>
                    <div
                      onClick={() => setSelectedPlan("Enterprise")}
                      className={`p-3 rounded-2xl border cursor-pointer ${
                        selectedPlan === "Enterprise" ? "border-[#393E46] bg-[#393E46] text-white" : "border-[#E5E5E5]"
                      }`}
                    >
                      <div className="font-bold">Enterprise Tier</div>
                      <div className="text-sm font-bold mt-1">Custom SLA & AI</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between pt-3 border-t border-[#E5E5E5]">
                {onboardingStep > 1 ? (
                  <button
                    onClick={() => setOnboardingStep(onboardingStep - 1)}
                    className="px-4 py-2 bg-[#EEEEEE] text-[#393E46] rounded-xl text-xs font-bold"
                  >
                    Back
                  </button>
                ) : <div />}

                {onboardingStep < 5 ? (
                  <button
                    onClick={() => setOnboardingStep(onboardingStep + 1)}
                    className="px-4 py-2 bg-[#393E46] text-white rounded-xl text-xs font-bold"
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      alert(`Workspace "${companyName}" successfully configured!`);
                      onClose();
                    }}
                    className="px-4 py-2 bg-[#16A34A] text-white rounded-xl text-xs font-bold"
                  >
                    Finish Setup & Launch
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
