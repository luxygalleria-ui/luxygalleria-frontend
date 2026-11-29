"use client";

import { useState, useEffect } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import axios from "axios";
import { CONTACT } from "../../lib/contact";
import { getAPIURL } from "../../lib/apiClient";

/**
 * WhatsApp + back-to-top, in the footer's bottom bar (not fixed), so they never cover content and need no
 * reserved space below the copyright. WhatsApp is also in the mobile menu.
 */
export default function FloatingActions() {
  // Admin "settings" can override this; see CONTACT for the default.
  const [whatsappNumber, setWhatsappNumber] = useState(CONTACT.whatsapp);

  useEffect(() => {
    axios.get(`${getAPIURL()}/settings`)
      .then((res) => {
        if (res.data.success && res.data.data?.whatsappNumber) setWhatsappNumber(String(res.data.data.whatsappNumber).replace(/\D/g, ""));
      })
      .catch(() => { /* the default number stays */ });
  }, []);

  const btn = "w-11 h-11 md:w-12 md:h-12 rounded-full text-white shadow-lg transition-colors flex items-center justify-center";
  return (
    <div className="flex flex-row gap-3 shrink-0">
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btn} bg-green-500 hover:bg-green-600`}
        aria-label="Contact us on WhatsApp"
      >
        <MessageCircle size={20} />
      </a>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`${btn} bg-[#8B5E34] hover:bg-[#6B4423]`}
        aria-label="Scroll to top"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
}
