import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Appointments from "@/pages/Appointments";
import Members from "@/pages/Members";
import NewMember from "@/pages/Members/NewMember";
import MemberDetail from "@/pages/Members/MemberDetail";
import Recharge from "@/pages/Recharge";
import ServiceRecordList from "@/pages/ServiceRecord";
import CompleteService from "@/pages/ServiceRecord/CompleteService";
import Reports from "@/pages/Reports";
import ToastContainer from "@/components/ToastContainer";
import { useAppData } from "@/hooks/useAppData";

function AppContent() {
  useAppData();
  
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/members" element={<Members />} />
          <Route path="/members/new" element={<NewMember />} />
          <Route path="/members/:id" element={<MemberDetail />} />
          <Route path="/recharge" element={<Recharge />} />
          <Route path="/service-records" element={<ServiceRecordList />} />
          <Route path="/service-records/complete/:id" element={<CompleteService />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Routes>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
