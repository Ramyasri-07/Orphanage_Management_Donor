import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import DonorAuth from "./pages/DonorAuth";
import OrphanageAuth from "./pages/OrphanageAuth";
import NGOAuth from "./pages/NGOAuth";
import DonorProfile from "./pages/DonorProfile";
import WelcomeDonor from "./pages/WelcomeDonor";
import WelcomeOrphanage from "./pages/WelcomeOrphanage";
import WelcomeNGO from "./pages/WelcomeNGO";
import RegisterChild from "./pages/RegisterChild";
import NeedDetails from "./pages/NeedDetails";
import DonationHistory from "./pages/DonationHistory";
import MyChildren from "./pages/MyChildren";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PendingNeeds from "./pages/PendingNeeds";
import PendingChildren from "./pages/PendingChildren";
import ApprovedNeeds from "./pages/ApprovedNeeds";
import ApprovedChildren from "./pages/ApprovedChildren";
import RejectedNeeds from "./pages/RejectedNeeds";
import RejectedChildren from "./pages/RejectedChildren";
import "./App.css";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/donor-auth" element={<DonorAuth />} />
                <Route path="/orphanage-auth" element={<OrphanageAuth />} />
                <Route path="/ngo-auth" element={<NGOAuth />} />
                <Route path="/welcome-donor" element={<WelcomeDonor />} />
                <Route path="/welcome-orphanage" element={<WelcomeOrphanage />} />
                <Route path="/welcome-ngo" element={<WelcomeNGO />} />
                <Route path="/donor-profile" element={<DonorProfile />} />
                <Route path="/donation-history" element={<DonationHistory />} />
                <Route path="/my-children" element={<MyChildren />} />
                <Route path="/register-child" element={<RegisterChild />} />
                <Route path="/need-details/:id" element={<NeedDetails />} />
                <Route path="/admin" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/pending-needs" element={<PendingNeeds />} />
                <Route path="/admin/pending-children" element={<PendingChildren />} />
                <Route path="/admin/approved-needs" element={<ApprovedNeeds />} />
                <Route path="/admin/approved-children" element={<ApprovedChildren />} />
                <Route path="/admin/rejected-needs" element={<RejectedNeeds />} />
                <Route path="/admin/rejected-children" element={<RejectedChildren />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
