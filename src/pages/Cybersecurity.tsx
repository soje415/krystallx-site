import { PillarLayout } from '../components/PillarLayout'
import { useSeo } from '../lib/seo'

export function Cybersecurity() {
  useSeo(
    'Cybersecurity — KrystallX Shield',
    'Offensive and defensive cybersecurity for government and enterprise: AI-assisted penetration testing, red-team and phishing simulation, vulnerability assessment, application and cloud security, and continuous attack-surface monitoring.',
  )
  return (
    <PillarLayout
      colorVar="var(--color-green)"
      colorClass="bg-green"
      eyebrow="Cybersecurity"
      title={<>We find the open door <em className="text-green not-italic">before</em> an attacker does.</>}
      description="Offensive and defensive cybersecurity for government and enterprise. We test systems the way a real adversary would — AI-assisted, methodical, and fully authorized — then help you close what we find and keep it closed. Every engagement is scoped in writing, run under rules of engagement, and reported with evidence you can act on."
      stats={[]}
      capabilities={[
        {
          name: 'Penetration Testing & Red Teaming',
          description: 'Authorized, scope-bound testing of networks, web and mobile applications, and infrastructure — modelling a real adversary from external reconnaissance through to impact. You get a prioritised, reproducible findings report, not a raw scanner dump.',
        },
        {
          name: 'Phishing & Social-Engineering Simulation',
          description: 'Controlled phishing and awareness campaigns that measure how your people actually respond under pressure, with per-team metrics and follow-up training — run with consent and clear reporting, never as a gotcha.',
        },
        {
          name: 'Vulnerability Assessment & Attack-Surface Monitoring',
          description: 'Continuous discovery of exposed assets, misconfigurations, and known-vulnerable services across your estate, triaged by real exploitability rather than raw CVSS, so your team fixes what matters first.',
        },
        {
          name: 'Application & API Security',
          description: 'Source-aware review and testing of web, mobile, and API surfaces — auth and access control, injection, business-logic flaws, and exposed secrets — mapped to how the application is actually used.',
        },
        {
          name: 'Cloud & Infrastructure Security',
          description: 'Configuration and identity review across cloud and container environments: over-broad permissions, exposed storage and management planes, and weak segmentation, measured against a hardened baseline.',
        },
        {
          name: 'AI-Assisted Triage & Monitoring',
          description: 'We put AI to work where it earns its place — correlating findings, summarising noise into signal, and flagging change on your attack surface — with a human analyst owning every conclusion that reaches you.',
        },
      ]}
      note="We conduct security testing only under written authorization and defined scope, for systems the client owns or is contractually entitled to test. Findings are shared confidentially with the client and never published or disclosed to third parties."
    />
  )
}
