import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import FormPage from "@/pages/FormPage";
import DownloadPage from "@/pages/DownloadPage";
import ManagePage from "@/pages/ManagePage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/form/:templateId" element={<FormPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/manage" element={<ManagePage />} />
      </Routes>
    </Router>
  );
}
