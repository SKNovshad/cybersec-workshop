import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import SectionA from './components/sections/SectionA';
import SectionB from './components/sections/SectionB';
import SectionC from './components/sections/SectionC';
import SectionD from './components/sections/SectionD';
import SectionE from './components/sections/SectionE';
import Quiz from './components/Quiz';
import CheatSheet from './components/CheatSheet';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <div className="cyber-bg" />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/section-a" element={<SectionA />} />
            <Route path="/section-b" element={<SectionB />} />
            <Route path="/section-c" element={<SectionC />} />
            <Route path="/section-d" element={<SectionD />} />
            <Route path="/section-e" element={<SectionE />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/cheatsheet" element={<CheatSheet />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>CyberNet Academy &copy; 2025 — 6-Day Cybersecurity &amp; Networking Workshop &nbsp;|&nbsp; <a href="/">Home</a></p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
