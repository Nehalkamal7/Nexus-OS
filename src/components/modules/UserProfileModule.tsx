import React from "react";
import { User as UserIcon, Shield, Laptop, Smartphone, Key, Lock } from "lucide-react";
import { User } from "../../types";

interface UserProfileProps {
  currentUser: User;
}

export const UserProfileModule: React.FC<UserProfileProps> = ({ currentUser }) => {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm flex items-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-[#393E46] text-white flex items-center justify-center font-bold text-xl shadow-nexus-md">
          {currentUser.avatar}
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#393E46]">{currentUser.name}</h2>
          <p className="text-xs text-[#929AAB]">{currentUser.role} • {currentUser.department}</p>
          <p className="text-xs text-[#2563EB] mt-0.5">{currentUser.email}</p>
        </div>
      </div>

      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
        <h3 className="text-sm font-bold text-[#393E46]">Active Single Sign-On Sessions</h3>
        <div className="space-y-2 text-xs">
          <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-xl flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Laptop className="w-4 h-4 text-[#393E46]" />
              <div>
                <div className="font-bold text-[#393E46]">MacBook Pro 16" (Current Device)</div>
                <div className="text-[10px] text-[#929AAB]">San Francisco, CA • Chrome v128</div>
              </div>
            </div>
            <span className="text-[10px] font-bold text-[#16A34A] bg-[#16A34A]/10 px-2 py-0.5 rounded">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
