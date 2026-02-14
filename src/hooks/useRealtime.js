import { useState, useEffect } from "react";
import { workspaceStorage, taskStorage, subscribe } from "../utils/storage";

/**
 * Custom hook to subscribe to real-time updates for a specific storage key.
 * @param {string} key - The storage key/table to watch (e.g., 'tasks', 'workspaces').
 * @param {any} initialData - Fallback data.
 * @returns {any} - The synchronized data.
 */
export const useRealtime = (key, initialData = null) => {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        let result;
        if (key === "workspaces") {
          result = await workspaceStorage.getAll();
        } else if (key === "tasks") {
          result = await taskStorage.getAll();
        }

        if (mounted && result) {
          setData(result);
        }
      } catch (err) {
        console.error(`Error fetching ${key}:`, err);
      }
    };

    // Initial fetch
    fetchData();

    // Subscribe to multiple related tables
    const tablesToWatch = [];
    if (key === "workspaces") {
      tablesToWatch.push("workspaces", "workspace_members");
    } else if (key === "tasks") {
      tablesToWatch.push("tasks", "task_assignees", "comments");
    } else {
      tablesToWatch.push(key);
    }

    const unsubscribers = tablesToWatch.map((table) =>
      subscribe(table, () => {
        // Re-fetch on any change in any watched table
        fetchData();
      }),
    );

    return () => {
      mounted = false;
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [key]);

  return data;
};
