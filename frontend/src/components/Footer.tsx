import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api/config';

const Footer: React.FC = () => {
  const { darkMode } = useTheme();

  const termsUrl = (lang: string) =>
    `${api.baseURL}${api.endpoints.termsDownload}?lang=${lang}`;

  return (
    <footer className={`${darkMode ? 'bg-gray-900 text-gray-300' : 'bg-gray-200 text-gray-700'} py-8 transition-colors duration-300`}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About Section */}
          <div>
            <h2 className="font-bold text-xl mb-4 text-primary">About</h2>
            <p className="text-sm">
              OctoCAT Supply is the leading provider of AI-powered smart products for your feline companions. Our innovative technology enhances your cat's wellbeing through intelligent monitoring, interactive entertainment, and personalized comfort solutions.
            </p>
          </div>

          {/* Account Section */}
          <div>
            <h2 className="font-bold text-xl mb-4 text-primary">Account</h2>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-primary">My Cart</a></li>
              <li><a href="#" className="hover:text-primary">Checkout</a></li>
              <li><a href="#" className="hover:text-primary">Shopping Details</a></li>
              <li><a href="#" className="hover:text-primary">Order</a></li>
              <li><a href="#" className="hover:text-primary">Help Center</a></li>
            </ul>
          </div>

          {/* Helpful Links Section */}
          <div>
            <h2 className="font-bold text-xl mb-4 text-primary">Helpful Links</h2>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-primary">Services</a></li>
              <li><a href="#" className="hover:text-primary">Supports</a></li>
              <li><a href="#" className="hover:text-primary">Feedback</a></li>
              <li>
                <span className="cursor-default" id="terms-label">Terms &amp; Conditions:</span>
                {' '}
                <span role="group" aria-labelledby="terms-label">
                  <a href={termsUrl('en')} download className="hover:text-primary underline" aria-label="Download Terms and Conditions in English">EN</a>
                  {' · '}
                  <a href={termsUrl('fr')} download className="hover:text-primary underline" aria-label="Download Terms and Conditions in French">FR</a>
                  {' · '}
                  <a href={termsUrl('de')} download className="hover:text-primary underline" aria-label="Download Terms and Conditions in German">DE</a>
                  {' · '}
                  <a href={termsUrl('es')} download className="hover:text-primary underline" aria-label="Download Terms and Conditions in Spanish">ES</a>
                </span>
              </li>
              <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Social Media Section */}
          <div>
            <h2 className="font-bold text-xl mb-4 text-primary">Social Media</h2>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-primary">Twitter</a></li>
              <li><a href="#" className="hover:text-primary">Facebook</a></li>
              <li><a href="#" className="hover:text-primary">Youtube</a></li>
              <li><a href="#" className="hover:text-primary">Linkedin</a></li>
              <li><a href="#" className="hover:text-primary">Instagram</a></li>
            </ul>
          </div>
        </div>

        <div className={`mt-8 pt-8 ${darkMode ? 'border-gray-700' : 'border-gray-300'} border-t text-center text-sm transition-colors duration-300`}>
          <p>Copyright © 2025 OctoCAT Supply. All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;