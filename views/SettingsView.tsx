"use client";

import PageHeader from "@/components/shared/PageHeader";
import BusinessHoursSection from "@/components/settings/BusinessHoursSection";
import WorkingDaysSection from "@/components/settings/WorkingDaysSection";
import DaysOffSection from "@/components/settings/DaysOffSection";

export default function SettingsView() {
  return (
    <>
      <PageHeader title="Cài đặt" />
      <div className="divide-y divide-line">
        <BusinessHoursSection />
        <WorkingDaysSection />
        <DaysOffSection />
      </div>
    </>
  );
}
