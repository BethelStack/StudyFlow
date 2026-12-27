import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FocusTimer from "../components/FocusTimer";
import { useAuth } from "../context/AuthContext";
import { fetchAllTasks } from "../services/api";
import "../styles/Dashboard.css";

function FocusStudioPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeTasks, setActiveTasks] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveTasks([]);
      return;
    }

    let cancelled = false;
    fetchAllTasks({ sort: "deadline" })
      .then((tasks) => {
        if (!cancelled) {
          setActiveTasks(tasks.filter((task) => task.status !== "completed"));
        }
      })
      .catch(() => {
        // Focus timer still works offline / without tasks
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleExit = () => {
    navigate("/", { replace: true });
  };

  return (
    <FocusTimer
      activeTasks={activeTasks}
      onExit={handleExit}
      exitLabel={isAuthenticated ? "Back to Dashboard" : "Back to Home"}
    />
  );
}

export default FocusStudioPage;
