import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import BingoPage from "./pages/BingoPage";
import RoulettePage from "./pages/RoulettePage";
import ShopPage from "./pages/ShopPage";
import DecoratePage from "./pages/DecoratePage";
import AdminPage from "./pages/AdminPage";
import Layout from "./components/Layout";
import { Student } from "./types/database";
import { getSessionUser, setSessionUser } from "./lib/auth";

export default function App() {
  const [user, setUser] = useState<Student | null>(null);
  const [currentPage, setCurrentPage] = useState<"login" | "home" | "bingo" | "roulette" | "admin" | "shop" | "decorate">("login");
  const [dailyBonusEarned, setDailyBonusEarned] = useState(false);

  const handleRefreshUser = (updatedUser: Student) => {
    setUser(updatedUser);
    setSessionUser(updatedUser);
  };

  // Load session state on mount
  useEffect(() => {
    const cached = getSessionUser();
    if (cached) {
      setUser(cached);
      setCurrentPage("home");
    }
  }, []);

  // Real-time synchronization of user points, role, items, and status from the backend
  useEffect(() => {
    if (!user?.id) return;

    const syncInterval = setInterval(() => {
      fetch(`/api/auth/me?studentId=${user.id}`)
        .then((res) => {
          if (res.status === 403) {
            handleLogout();
            alert("⚠️ 이 계정은 선생님에 의해 정지되었습니다.");
            return null;
          }
          if (res.ok) return res.json();
          throw new Error("Sync error");
        })
        .then((data) => {
          if (data && data.success && data.user) {
            const fetched = data.user;
            if (
              fetched.points !== user.points ||
              fetched.role !== user.role ||
              fetched.status !== user.status ||
              fetched.droplet_color_key !== user.droplet_color_key ||
              JSON.stringify(fetched.equipped_items) !== JSON.stringify(user.equipped_items)
            ) {
              setUser(fetched);
              setSessionUser(fetched);
            }
          }
        })
        .catch(() => {});
    }, 3000);

    return () => clearInterval(syncInterval);
  }, [user?.id, user?.points, user?.role, user?.status]);

  const handleLoginSuccess = (loggedInUser: Student, earnedDailyBonus: boolean) => {
    setUser(loggedInUser);
    setSessionUser(loggedInUser);
    setDailyBonusEarned(earnedDailyBonus);
    setCurrentPage("home");
  };

  const handleLogout = () => {
    setUser(null);
    setSessionUser(null);
    setDailyBonusEarned(false);
    setCurrentPage("login");
  };

  const handleRefreshPointsOffset = (newPoints: number) => {
    if (user) {
      const updated = { ...user, points: newPoints };
      setUser(updated);
      setSessionUser(updated);
    }
  };

  // Admin access validation with passcode '7147'
  const handleToggleAdminRole = () => {
    if (!user) return;

    if (user.role !== "admin") {
      alert("⚠️ 선생님(관리자) 등급만 접근할 수 있습니다.");
      return;
    }

    const code = prompt("선생님(관리자) 보안 번호 4자리를 입력해주세요:");
    if (code !== "7147") {
      alert("⚠️ 보안 번호가 올바르지 않아 관리자 콘솔 입장이 취소되었습니다.");
      return;
    }

    // Navigate to admin workspace
    setCurrentPage("admin");
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      {currentPage === "login" ? (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      ) : (
        <Layout 
          user={user} 
          onLogout={handleLogout} 
          onToggleAdmin={handleToggleAdminRole}
          title={
            currentPage === "home" ? "물방울 학급 광장" :
            currentPage === "bingo" ? "5x5 물방울 빙고게임 대강당" :
            currentPage === "roulette" ? "행운의 포인트 룰렛방" :
            currentPage === "shop" ? "포근포근 물방울 상점" :
            currentPage === "decorate" ? "내 물방울 꾸미기" : "선생님의 모임 통제 교탁"
          }
        >
          {currentPage === "home" && (
            <HomePage 
              user={user!} 
              onNavigate={setCurrentPage} 
              dailyEarnedAlert={dailyBonusEarned}
              onClearDailyAlert={() => setDailyBonusEarned(false)}
            />
          )}

          {currentPage === "bingo" && (
            <BingoPage 
              user={user!} 
              onNavigate={setCurrentPage}
              onRefreshPoints={handleRefreshPointsOffset}
            />
          )}

          {currentPage === "roulette" && (
            <RoulettePage 
              user={user!} 
              onNavigate={setCurrentPage}
              onRefreshPoints={handleRefreshPointsOffset}
            />
          )}

          {currentPage === "shop" && (
            <ShopPage 
              user={user!} 
              onNavigate={setCurrentPage}
              onRefreshUser={handleRefreshUser}
            />
          )}

          {currentPage === "decorate" && (
            <DecoratePage 
              user={user!} 
              onNavigate={setCurrentPage}
              onRefreshUser={handleRefreshUser}
            />
          )}

          {currentPage === "admin" && (
            <AdminPage 
              user={user!} 
              onNavigate={setCurrentPage}
            />
          )}
        </Layout>
      )}
    </div>
  );
}
