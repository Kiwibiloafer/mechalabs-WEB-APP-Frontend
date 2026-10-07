import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — MechaLabs Cloud",
  description:
    "Read the MechaLabs Cloud Terms of Service. Understand your rights and responsibilities when using our Industrial IoT platform.",
};

const LAST_UPDATED = "October 1, 2026";
const EFFECTIVE_DATE = "October 1, 2026";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col">
      {/* ── Navbar ── */}
      <header className="border-b-2 border-[#2d2d2d] px-6 py-4 flex items-center justify-between sticky top-0 z-50 bg-[#0d0d0d]/95 backdrop-blur-sm">
        <Link
          href="/"
          className="flex items-center gap-2 group"
          aria-label="Back to MechaLabs Home"
        >
          <span className="text-[#f5c400] text-xl leading-none">⬡</span>
          <span className="font-bold text-sm tracking-widest uppercase text-white group-hover:text-[#f5c400] transition-colors duration-100">
            MechaLabs
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-[11px] font-bold uppercase tracking-widest text-[#b8b8b8] hover:text-white px-4 py-2 border-2 border-transparent hover:border-[#2d2d2d] transition-all duration-100"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="text-[11px] font-bold uppercase tracking-widest text-black bg-[#f5c400] px-4 py-2.5 border-2 border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16 md:py-24">
        {/* Page header */}
        <div className="mb-12 pb-8 border-b-2 border-[#2d2d2d]">
          <div className="inline-block bg-[#f5c400] px-3 py-1 mb-5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Legal
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight mb-4">
            Terms of Service
          </h1>
          <div className="flex flex-wrap gap-6 text-[11px] font-bold uppercase tracking-widest text-[#4a4a4a]">
            <span>Effective: {EFFECTIVE_DATE}</span>
            <span>Last Updated: {LAST_UPDATED}</span>
          </div>
        </div>

        {/* Table of Contents */}
        <nav
          aria-label="Terms of Service sections"
          className="mb-12 border-2 border-[#2d2d2d] p-6"
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400] mb-4">
            Table of Contents
          </p>
          <ol className="flex flex-col gap-1.5">
            {[
              "Acceptance of Terms",
              "Description of Service",
              "Account Registration & Eligibility",
              "User Obligations",
              "Acceptable Use Policy",
              "API & Device Usage",
              "Data, Privacy & Security",
              "Intellectual Property",
              "Payment & Subscriptions",
              "Limitation of Liability",
              "Indemnification",
              "Termination",
              "Changes to Terms",
              "Governing Law",
              "Contact Information",
            ].map((section, i) => (
              <li key={section}>
                <a
                  href={`#section-${i + 1}`}
                  className="text-sm text-[#6b6b6b] hover:text-[#f5c400] transition-colors duration-100"
                >
                  <span className="font-mono text-[#4a4a4a] mr-2">
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  {section}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Terms content */}
        <article className="prose-custom flex flex-col gap-12">
          {/* Intro */}
          <p className="text-sm text-[#6b6b6b] leading-relaxed border-l-4 border-[#f5c400] pl-4">
            Please read these Terms of Service carefully before using the
            MechaLabs Cloud platform. By creating an account or using any part
            of our services, you agree to be bound by these terms. If you do
            not agree, do not use the Service.
          </p>

          <TermsSection id="section-1" title="1. Acceptance of Terms">
            <p>
              By accessing or using MechaLabs Cloud (the &quot;Service&quot;), operated
              by MechaLabs (&quot;Company&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), you confirm
              that you are at least 18 years of age, have read and understood
              these Terms, and agree to be legally bound by them, including our
              Privacy Policy incorporated herein by reference.
            </p>
            <p className="mt-3">
              If you are using the Service on behalf of an organization, you
              represent and warrant that you have the authority to bind that
              organization to these Terms. In that case, &quot;you&quot; refers to both
              you individually and the organization.
            </p>
          </TermsSection>

          <TermsSection id="section-2" title="2. Description of Service">
            <p>
              MechaLabs Cloud is an industrial Internet of Things (IoT) cloud
              platform that provides:
            </p>
            <ul>
              <li>
                Real-time device telemetry collection via MQTT and WebSocket
                protocols
              </li>
              <li>
                BLE-to-cloud bridging for Bluetooth Low Energy devices
              </li>
              <li>
                Device fleet management, including ESP32, Arduino, and
                compatible embedded systems
              </li>
              <li>
                Custom datastream definition with configurable data types,
                units, and direction
              </li>
              <li>
                Command dispatch to connected devices with delivery status
                tracking
              </li>
              <li>
                Role-based access control (RBAC) and team permission management
              </li>
              <li>REST API and WebSocket API for programmatic access</li>
            </ul>
            <p className="mt-3">
              We reserve the right to modify, suspend, or discontinue any
              feature of the Service at any time with reasonable notice.
            </p>
          </TermsSection>

          <TermsSection id="section-3" title="3. Account Registration & Eligibility">
            <p>
              To use the Service, you must register an account by providing a
              valid email address, a secure password, and your name. You agree
              to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information</li>
              <li>
                Maintain and promptly update your account information to keep
                it accurate
              </li>
              <li>
                Keep your password confidential and not share it with others
              </li>
              <li>
                Be responsible for all activity that occurs under your account
              </li>
              <li>
                Immediately notify us of any unauthorized use of your account
              </li>
            </ul>
            <p className="mt-3">
              We reserve the right to suspend or terminate accounts that violate
              these Terms or that we reasonably believe to be fraudulent, abusive,
              or associated with prohibited activities.
            </p>
          </TermsSection>

          <TermsSection id="section-4" title="4. User Obligations">
            <p>
              You are solely responsible for all data, content, and actions
              transmitted through or associated with your account. You agree to:
            </p>
            <ul>
              <li>
                Use the Service only for lawful purposes and in compliance with
                all applicable laws and regulations
              </li>
              <li>
                Not impersonate any person or entity or misrepresent your
                affiliation with any person or entity
              </li>
              <li>
                Maintain appropriate physical and digital security for your
                connected devices
              </li>
              <li>
                Ensure that device firmware interacting with the platform
                complies with applicable safety standards
              </li>
              <li>
                Not attempt to gain unauthorized access to other users&apos;
                accounts, devices, or data
              </li>
            </ul>
          </TermsSection>

          <TermsSection id="section-5" title="5. Acceptable Use Policy">
            <p>
              You may not use the Service to:
            </p>
            <ul>
              <li>
                Transmit malware, viruses, or any code designed to disrupt or
                damage systems
              </li>
              <li>
                Conduct unauthorized penetration testing, vulnerability scanning,
                or denial-of-service attacks against our infrastructure or other
                users
              </li>
              <li>
                Transmit data that violates privacy laws or contains personally
                identifiable information without proper consent
              </li>
              <li>
                Reverse-engineer, decompile, or attempt to extract the source
                code of the platform
              </li>
              <li>
                Resell or sublicense the Service without explicit written
                permission from MechaLabs
              </li>
              <li>
                Use automated scripts or bots to create accounts or access the
                Service in a manner that circumvents rate limits
              </li>
              <li>
                Connect devices intended to monitor individuals without their
                explicit informed consent
              </li>
            </ul>
            <p className="mt-3">
              Violation of this Acceptable Use Policy may result in immediate
              suspension or termination of your account without refund.
            </p>
          </TermsSection>

          <TermsSection id="section-6" title="6. API & Device Usage">
            <p>
              Access to the MechaLabs API is subject to rate limits as defined
              in your subscription plan. You agree to:
            </p>
            <ul>
              <li>
                Use API keys and MQTT credentials securely and not embed them
                in publicly accessible code repositories
              </li>
              <li>
                Implement proper error handling in your firmware to avoid
                excessive reconnection storms
              </li>
              <li>
                Respect the payload size limits and MQTT publish frequency
                limits defined in the documentation
              </li>
              <li>
                Not use the API to interfere with the platform&apos;s operation or
                other users&apos; device connectivity
              </li>
            </ul>
            <p className="mt-3">
              We may throttle or suspend API access that causes abnormal load
              on our infrastructure, with or without notice depending on severity.
            </p>
          </TermsSection>

          <TermsSection id="section-7" title="7. Data, Privacy & Security">
            <p>
              You retain ownership of all telemetry data, device configurations,
              and content you create through the Service. By using the Service,
              you grant MechaLabs a limited, non-exclusive license to store,
              process, and display your data solely for the purpose of providing
              the Service.
            </p>
            <p className="mt-3">
              We implement industry-standard security measures including JWT
              authentication, encrypted transport (TLS), and hashed credentials.
              However, no system is 100% secure, and you acknowledge that you
              transmit data at your own risk. You are responsible for ensuring
              that sensitive or safety-critical data transmitted via the platform
              is appropriately safeguarded at the application level.
            </p>
            <p className="mt-3">
              We will not sell, rent, or share your personal data with third
              parties for marketing purposes. See our Privacy Policy for full
              details on data handling.
            </p>
          </TermsSection>

          <TermsSection id="section-8" title="8. Intellectual Property">
            <p>
              The MechaLabs Cloud platform, including its software, design,
              trademarks, logos, documentation, and APIs, is owned by MechaLabs
              and protected by applicable intellectual property laws. You are
              granted a limited, revocable, non-exclusive, non-transferable
              license to use the Service for your internal business or personal
              purposes.
            </p>
            <p className="mt-3">
              You may not use the MechaLabs name, logo, or trademarks without
              prior written permission. Any feedback or suggestions you provide
              regarding the Service may be used by us without obligation to you.
            </p>
          </TermsSection>

          <TermsSection id="section-9" title="9. Payment & Subscriptions">
            <p>
              The Free tier is provided at no cost. Paid plans are billed on a
              monthly or annual basis as selected at time of purchase. All fees
              are listed in USD unless otherwise specified. By subscribing to a
              paid plan, you authorize us to charge your payment method on a
              recurring basis.
            </p>
            <ul>
              <li>
                <strong>Cancellation:</strong> You may cancel at any time;
                access continues until the end of the current billing period
              </li>
              <li>
                <strong>Refunds:</strong> We offer a 14-day refund for first-time
                paid subscriptions. Subsequent renewals are non-refundable
              </li>
              <li>
                <strong>Price changes:</strong> We will notify you at least 30
                days before any price increase takes effect
              </li>
              <li>
                <strong>Suspension for non-payment:</strong> Accounts with
                failed payments may be suspended after a grace period of 7 days
              </li>
            </ul>
          </TermsSection>

          <TermsSection id="section-10" title="10. Limitation of Liability">
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, MECHALABS
              SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
              CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul>
              <li>Loss of data or device connectivity</li>
              <li>
                Physical damage to property caused by device commands sent
                through the platform
              </li>
              <li>Lost profits or business interruption</li>
              <li>Personal injury resulting from device malfunction</li>
            </ul>
            <p className="mt-3">
              OUR TOTAL LIABILITY FOR ANY CLAIM ARISING OUT OF OR RELATING TO
              THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID TO US IN THE
              12 MONTHS PRECEDING THE CLAIM, OR $100, WHICHEVER IS GREATER.
            </p>
            <p className="mt-3 text-[#e63946] font-semibold">
              ⚠ The platform is not certified for safety-critical applications.
              Do not use MechaLabs Cloud to control systems where failure could
              result in injury, death, or significant property damage without
              independent safety systems in place.
            </p>
          </TermsSection>

          <TermsSection id="section-11" title="11. Indemnification">
            <p>
              You agree to indemnify, defend, and hold harmless MechaLabs, its
              officers, directors, employees, and agents from and against any
              claims, liabilities, damages, losses, and expenses (including
              reasonable legal fees) arising out of or related to:
            </p>
            <ul>
              <li>Your use of the Service or violation of these Terms</li>
              <li>Your device data or content</li>
              <li>
                Any harm caused by devices you control through the platform
              </li>
              <li>
                Your violation of any third-party rights or applicable law
              </li>
            </ul>
          </TermsSection>

          <TermsSection id="section-12" title="12. Termination">
            <p>
              Either party may terminate the relationship at any time. You may
              terminate by deleting your account and ceasing use of the Service.
              We may terminate or suspend your account with or without notice for
              violation of these Terms, non-payment, or any other reason we deem
              necessary to protect the platform or other users.
            </p>
            <p className="mt-3">
              Upon termination, your access to the Service will cease
              immediately. Your data will be retained for 30 days after
              termination, after which it may be permanently deleted. You are
              responsible for exporting any data you wish to retain prior to
              termination.
            </p>
          </TermsSection>

          <TermsSection id="section-13" title="13. Changes to Terms">
            <p>
              We may update these Terms from time to time. When we do, we will
              revise the &quot;Last Updated&quot; date at the top of this page and, for
              material changes, send an email notification to your registered
              address. Your continued use of the Service after such changes
              constitutes acceptance of the new Terms.
            </p>
          </TermsSection>

          <TermsSection id="section-14" title="14. Governing Law">
            <p>
              These Terms are governed by and construed in accordance with the
              laws of the Republic of Indonesia, without regard to conflict of
              law principles. Any dispute arising under these Terms shall be
              subject to the exclusive jurisdiction of the courts located in
              Jakarta, Indonesia.
            </p>
          </TermsSection>

          <TermsSection id="section-15" title="15. Contact Information">
            <p>
              If you have any questions about these Terms, please contact us:
            </p>
            <div className="mt-4 border-2 border-[#2d2d2d] p-4 font-mono text-sm text-[#b8b8b8]">
              <p>
                <strong className="text-white">MechaLabs</strong>
              </p>
              <p>Email: legal@mechalabs.io</p>
              <p>Support: support@mechalabs.io</p>
              <p>Website: https://mechalabs.io</p>
            </div>
          </TermsSection>
        </article>

        {/* Back to register */}
        <div className="mt-16 pt-8 border-t-2 border-[#2d2d2d] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-sm text-[#6b6b6b]">
            By registering, you agree to these Terms.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest text-black bg-[#f5c400] border-2 border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all duration-100"
          >
            Create Account →
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-[#2d2d2d] px-6 py-4 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a]">
          MechaLabs Cloud — Industrial IoT Platform
        </span>
        <Link
          href="/"
          className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] hover:text-[#f5c400] transition-colors duration-100"
        >
          ← Back to Home
        </Link>
      </footer>
    </div>
  );
}

// ─── Helper component ────────────────────────────────────────────────────────

function TermsSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <h2
        id={`${id}-heading`}
        className="text-xl font-bold text-white tracking-tight mb-4 pb-3 border-b-2 border-[#1a1a1a]"
      >
        {title}
      </h2>
      <div className="text-sm text-[#b8b8b8] leading-relaxed [&_ul]:mt-3 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_li]:flex [&_li]:items-start [&_li]:gap-2 [&_li]:before:content-['—'] [&_li]:before:text-[#f5c400] [&_li]:before:shrink-0 [&_strong]:text-white">
        {children}
      </div>
    </section>
  );
}
