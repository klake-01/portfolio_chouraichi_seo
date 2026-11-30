import React from 'react';
import { SiWhatsapp } from 'react-icons/si';

interface WhatsAppIconProps {
  className?: string;
}

/**
 * Authentic WhatsApp brand mark via Simple Icons (react-icons/si).
 */
export const WhatsAppIcon: React.FC<WhatsAppIconProps> = ({ className = 'w-[19px] h-[19px]' }) => (
  <SiWhatsapp className={className} aria-hidden="true" />
);
