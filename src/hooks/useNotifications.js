import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { useToast } from "../contexts/ToastContext";

/**
 * Custom hook to listen for real-time notifications (new tasks, workspace adds)
 * @param {Object} currentUser - The currently logged in user
 */
export const useNotifications = (currentUser) => {
  const { showToast } = useToast();
  const lastEventRef = useRef(null);

  useEffect(() => {
    if (!currentUser) return;

    // Single channel for all relevant public changes
    const channel = supabase
      .channel("any")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "tasks" },
        async (payload) => {
          console.log("🔔 Realtime Task Received:", payload);
          const newTask = payload.new;

          // Don't notify if the user is the creator
          if (newTask.created_by === currentUser.id) {
            console.log("⏭️ Skipping: User is creator");
            return;
          }

          // Check if user is a member of this workspace
          const { data: member } = await supabase
            .from("workspace_members")
            .select("id")
            .eq("workspace_id", newTask.workspace_id)
            .eq("user_id", currentUser.id)
            .single();

          if (member) {
            console.log("✅ Member check passed, showing toast");
            if (lastEventRef.current === `task_${newTask.id}`) return;
            lastEventRef.current = `task_${newTask.id}`;
            showToast(`New Task: ${newTask.title}`, "info");
          } else {
            console.log(
              "❌ User is not a member of workspace:",
              newTask.workspace_id,
            );
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "workspace_members" },
        async (payload) => {
          console.log("🔔 Realtime Workspace Member Received:", payload);
          const newMember = payload.new;

          if (newMember.user_id === currentUser.id) {
            const { data: workspace } = await supabase
              .from("workspaces")
              .select("name")
              .eq("id", newMember.workspace_id)
              .single();

            if (workspace) {
              if (lastEventRef.current === `ws_${newMember.id}`) return;
              lastEventRef.current = `ws_${newMember.id}`;
              showToast(
                `You've been added to workspace: ${workspace.name}`,
                "success",
              );
            }
          }
        },
      )
      .subscribe((status) => {
        console.log("📡 Notification Subscription Status:", status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser, showToast]);
};
