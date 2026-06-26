"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { LandingPage } from "@/components/LandingPage";
import { DashboardShell } from "@/components/DashboardShell";
import { DashboardView } from "@/components/views/DashboardView";
import { ChallengesView } from "@/components/views/ChallengesView";
import { ChallengeSolveView } from "@/components/views/ChallengeSolveView";
import { CoursesView } from "@/components/views/CoursesView";
import { LeaderboardView } from "@/components/views/LeaderboardView";
import { AchievementsView } from "@/components/views/AchievementsView";
import { TournamentsView } from "@/components/views/TournamentsView";
import { ProfileView } from "@/components/views/ProfileView";
import { SettingsView } from "@/components/views/SettingsView";
import { LearningView } from "@/components/views/LearningView";
import { PlaygroundView } from "@/components/views/PlaygroundView";
import { motion, AnimatePresence } from "framer-motion";

export default function Page() {
  const { isAuthenticated, activeTab } = useApp();

  // Route sub-views dynamically within the main portal layout shell
  const renderViewContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardView />;
      case "challenges":
        return <ChallengesView />;
      case "challenge-detail":
        return <ChallengeSolveView />;
      case "courses":
        return <CoursesView />;
      case "learning":
        return <LearningView />;
      case "playground":
        return <PlaygroundView />;
      case "leaderboard":
        return <LeaderboardView />;
      case "achievements":
        return <AchievementsView />;
      case "tournaments":
        return <TournamentsView />;
      case "profile":
        return <ProfileView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  // If user is not logged in, render the gorgeous glowing landing page
  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // If logged in, wrap the workspace in the navigation sidebar framework layout
  return (
    <DashboardShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="w-full h-full"
        >
          {renderViewContent()}
        </motion.div>
      </AnimatePresence>
    </DashboardShell>
  );
}
