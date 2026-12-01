// import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
// import { ProtectedRoute } from "@/components/ProtectedRoute";
// import { PublicOnlyRoute } from "@/components/PublicOnlyRoute";
// import { AuthProvider } from "@/context/AuthContext";
// import { useAuth } from "@/hooks/useAuth";
// import { AddCoordinatorPage } from "@/pages/Admin/AddCoordinatorPage";
// import { AdminDashboardPage } from "@/pages/Admin/AdminDashboardPage";
// import { AdminSettingsPage } from "@/pages/Admin/AdminSettingsPage";
// import { AdminUsersPage } from "@/pages/Admin/AdminUsersPage";
// import { CoordinatorDetailPage } from "@/pages/Admin/CoordinatorDetailPage";
// import { AffectedDashboardPage } from "@/pages/AffectedPeople/AffectedDashboardPage";
// import { CoordinatorDashboardPage } from "@/pages/Cooridinator/CoordinatorDashboardPage";
// import { LoginPage } from "@/pages/LoginPage";
// import { SignupPage } from "@/pages/AffectedPeople/SignupPage";
// import { UnauthorizedPage } from "@/pages/UnauthorizedPage";
// import { getDashboardRouteForRole } from "@/types/auth";

// function RootRedirect() {
//   const { isAuthenticated, user } = useAuth();

//   if (isAuthenticated && user) {
//     return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
//   }

//   return <Navigate to="/login" replace />;
// }

// export function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Routes>
//           <Route path="/" element={<RootRedirect />} />

//           <Route element={<PublicOnlyRoute />}>
//             <Route path="/login" element={<LoginPage />} />
//             <Route path="/affected-people/signup" element={<SignupPage />} />
//           </Route>

//           <Route path="/unauthorized" element={<UnauthorizedPage />} />

//           <Route element={<ProtectedRoute allowedRoles={["AffectedPerson"]} />}>
//             <Route
//               path="/affected/dashboard"
//               element={<AffectedDashboardPage />}
//             />
//           </Route>

//           <Route element={<ProtectedRoute allowedRoles={["Coordinator"]} />}>
//             <Route
//               path="/coordinator/dashboard"
//               element={<CoordinatorDashboardPage />}
//             />
//           </Route>

//           <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
//             <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
//             <Route path="/admin/users" element={<AdminUsersPage />} />
//             <Route path="/admin/coordinators/new" element={<AddCoordinatorPage />} />
//             <Route path="/admin/coordinators/:id" element={<CoordinatorDetailPage />} />
//             <Route path="/admin/settings" element={<AdminSettingsPage />} />
//           </Route>

//           <Route path="*" element={<RootRedirect />} />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }

// export default App;


import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicOnlyRoute } from "@/components/PublicOnlyRoute";
import { AuthProvider } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { AddCoordinatorPage } from "@/pages/Admin/AddCoordinatorPage";
import { AdminDashboardPage } from "@/pages/Admin/AdminDashboardPage";
import { AdminSettingsPage } from "@/pages/Admin/AdminSettingsPage";
import { AdminUsersPage } from "@/pages/Admin/AdminUsersPage";
import { CoordinatorDetailPage } from "@/pages/Admin/CoordinatorDetailPage";
import { AffectedDashboardPage } from "@/pages/AffectedPeople/AffectedDashboardPage";
import { CoordinatorDashboardPage } from "@/pages/Cooridinator/CoordinatorDashboardPage";
import { LoginPage } from "@/pages/LoginPage";
import { SignupPage } from "@/pages/AffectedPeople/SignupPage";
import { UnauthorizedPage } from "@/pages/UnauthorizedPage";
import { getDashboardRouteForRole } from "@/types/auth";

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardRouteForRole(user.role)} replace />;
  }

  return <Navigate to="/login" replace />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/affected-people/signup" element={<SignupPage />} />
          </Route>

          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute allowedRoles={["AffectedPerson"]} />}>
            <Route
              path="/affected/dashboard"
              element={<AffectedDashboardPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["Coordinator"]} />}>
            <Route
              path="/coordinator/dashboard"
              element={<CoordinatorDashboardPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/coordinators/new" element={<AddCoordinatorPage />} />
            <Route path="/admin/coordinators/:id" element={<CoordinatorDetailPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;