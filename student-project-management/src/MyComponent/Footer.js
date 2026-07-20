import React from "react";
import "./HSF.css";

export default function Footer() {
  return (
    <footer className="footer">
      &copy; {new Date().getFullYear()} SPMS Admin. All rights reserved.
    </footer>
  );
}
