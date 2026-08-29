import React from "react";
import { Link } from "react-router-dom";
import PageMeta from "../components/shared/PageMeta";

export default function CodeOfConduct() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Code of Conduct" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">Member Code of Conduct</h1>
        <p className="text-black/50 font-medium mb-10">Last updated: August 29, 2026</p>
        <div className="prose prose-slate max-w-none">
          <p>GAIN Power is a professional network for people who defend and strengthen democracy — campaign staff, organizers, advocates, vendors, technologists, and the organizations that employ them. This Code of Conduct describes how we expect every member to behave so the community stays safe, honest, and useful. By joining or using GAIN Power, you agree to follow it.</p>

          <h2>1. Who this applies to</h2>
          <p>This Code applies to everyone who uses GAIN Power: applicants, approved members, organization page managers, event attendees, and anyone posting, messaging, hiring, or transacting through the platform. It applies across profiles, posts, comments, recommendations, messages, events, the marketplace, and any GAIN-run space, online or off.</p>

          <h2>2. Our shared values</h2>
          <p>GAIN Power exists to support pro-democracy work. We are committed to inclusion, honesty, mutual respect, and the safety of every member. We expect members to engage in good faith, treat the movement as bigger than any one person or organization, and help keep the network a place where people can find real allies, real opportunities, and real help.</p>

          <h2>3. Treat people with respect</h2>
          <p>Do not harass, bully, threaten, demean, or discriminate against anyone on the basis of race, ethnicity, national origin, religion, gender, gender identity or expression, sexual orientation, disability, age, immigration status, socioeconomic class, or any other protected or personal characteristic. Disagreements happen in political work — keep them about ideas and work, not about people.</p>

          <h2>4. No harassment or harm</h2>
          <p>Sexual harassment, unwanted advances, stalking, doxxing, threats of violence, hate speech, and incitement are prohibited and will result in action up to and including permanent removal. We take reports of harm seriously and respond to them privately.</p>

          <h2>5. Be honest and professional</h2>
          <p>Do not misrepresent your credentials, work history, employer authority, or identity. Do not fabricate professional relationships, projects, client engagements, or recommendations. Do not create or claim an organization page you are not authorized to manage. Accuracy builds trust in this network; dishonesty breaks it.</p>

          <h2>6. Protect confidentiality and privacy</h2>
          <p>Respect other members' privacy. Do not share, screenshot, publish, or republish private member information, private conversations, or pre-launch content you encounter during the private beta. This is also required by our <Link className="text-blue-700 underline" to="/nda">Non-Disclosure Agreement</Link>.</p>

          <h2>7. No platform manipulation</h2>
          <p>Do not game recommendations, reviews, ratings, or search ranking; coordinate inauthentic endorsements; create fake or duplicate accounts; scrape or harvest member data; or use automated tools to extract information. Compete on the quality of your work, not on manipulating the platform.</p>

          <h2>8. Respect the movement</h2>
          <p>GAIN Power is a pro-democracy network. Do not use the platform to spread disinformation that threatens free and fair elections, to suppress or intimidate voters, or to advance work aimed at undermining democratic institutions. Behavior that contradicts the purpose of this community may result in removal regardless of who you are.</p>

          <h2>9. Reporting concerns</h2>
          <p>If you experience or witness conduct that violates this Code, you can report it through the report controls on the relevant content or via our <Link className="text-blue-700 underline" to="/contact">Contact page</Link>. We treat reports in confidence, act on credible reports, and do not tolerate retaliation against anyone who reports in good faith.</p>

          <h2>10. Enforcement</h2>
          <p>GAIN may remove content, limit features, hide listings, suspend, or close accounts when we reasonably believe this Code (or our Terms) has been violated. Where appropriate we will explain our concern and give a chance to respond, but we may act immediately to protect members or the platform.</p>

          <h2>11. Your acknowledgment</h2>
          <p>When you check the Code of Conduct box on your application, you confirm that you have read this Code and agree to abide by it as a condition of participation in GAIN Power.</p>
        </div>
      </div>
    </div>
  );
}