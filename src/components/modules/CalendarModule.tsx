import React, { useState } from "react";
import { Calendar as CalendarIcon, Clock, Plus, MapPin, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarEvent } from "../../types";

interface CalendarModuleProps {
  events: CalendarEvent[];
}

export const CalendarModule: React.FC<CalendarModuleProps> = ({ events: initialEvents }) => {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm">
        <div>
          <div className="text-xs font-semibold text-[#929AAB]">Executive Calendar & Room Scheduling</div>
          <div className="text-xl font-bold text-[#393E46]">August 2026 Schedule</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("month")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              viewMode === "month" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Month View
          </button>
          <button
            onClick={() => setViewMode("week")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              viewMode === "week" ? "bg-[#393E46] text-white" : "bg-[#F7F7F7] text-[#393E46]"
            }`}
          >
            Week View
          </button>
        </div>
      </div>

      <div className="p-6 bg-white border border-[#E5E5E5] rounded-3xl shadow-nexus-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {events.map((ev) => (
            <div key={ev.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-2xl space-y-2 text-xs">
              <div className="font-bold text-sm text-[#393E46]">{ev.title}</div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#929AAB]">
                <Clock className="w-3.5 h-3.5" />
                <span>{ev.time} ({ev.date})</span>
              </div>
              {ev.location && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#929AAB]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{ev.location}</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#E5E5E5] text-[10px] text-[#393E46] font-semibold">
                Attendees: {ev.attendees.join(", ")}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
