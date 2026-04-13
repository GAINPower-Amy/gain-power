import React from "react";
import PageMeta from "../components/shared/PageMeta";

export default function CookiePolicy() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Cookie Policy" />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-8">Cookie Policy</h1>
        
        <div className="rich-text-content prose prose-slate max-w-none">
          <p className="text-black/60 font-medium">Last Updated: April 2026</p>
          
          <p>
            This Cookie Policy explains how GAIN Power ("we", "us", and "our") uses cookies and similar technologies 
            to recognize you when you visit our platform. It explains what these technologies are and why we use them, 
            as well as your rights to control our use of them.
          </p>

          <h2>What are cookies?</h2>
          <p>
            Cookies are small data files that are placed on your computer or mobile device when you visit a website. 
            Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, 
            as well as to provide reporting information.
          </p>

          <h2>Why do we use cookies?</h2>
          <p>
            We use first-party and third-party cookies for several reasons. Some cookies are required for technical 
            reasons in order for our platform to operate, and we refer to these as "essential" or "strictly necessary" cookies. 
            Other cookies enable us to track and target the interests of our users to enhance the experience on our platform.
          </p>

          <h3>Essential Cookies</h3>
          <p>
            These cookies are strictly necessary to provide you with services available through our platform and to use 
            some of its features, such as access to secure areas. Because these cookies are strictly necessary to deliver 
            the platform to you, you cannot refuse them without impacting how our platform functions.
          </p>

          <h3>Performance and Functionality Cookies</h3>
          <p>
            These cookies are used to enhance the performance and functionality of our platform but are non-essential 
            to their use. However, without these cookies, certain functionality (like videos) may become unavailable.
          </p>

          <h3>Analytics and Customization Cookies</h3>
          <p>
            These cookies collect information that is used either in aggregate form to help us understand how our platform 
            is being used or how effective our marketing campaigns are, or to help us customize our platform for you.
          </p>

          <h2>How can I control cookies?</h2>
          <p>
            You have the right to decide whether to accept or reject cookies. You can set or amend your web browser controls 
            to accept or refuse cookies. If you choose to reject cookies, you may still use our website though your access 
            to some functionality and areas of our website may be restricted.
          </p>
          <p>
            As the means by which you can refuse cookies through your web browser controls vary from browser-to-browser, 
            you should visit your browser's help menu for more information.
          </p>

          <h2>Changes to this Cookie Policy</h2>
          <p>
            We may update this Cookie Policy from time to time in order to reflect, for example, changes to the cookies 
            we use or for other operational, legal or regulatory reasons. Please therefore re-visit this Cookie Policy 
            regularly to stay informed about our use of cookies and related technologies.
          </p>

          <h2>Contact Us</h2>
          <p>
            If you have any questions about our use of cookies or other technologies, please contact us via our Contact page.
          </p>
        </div>
      </div>
    </div>
  );
}