import type { LessonAiMetadata, LessonSection } from "@/types/lesson";

export interface SeedLessonInput {
  slug: string;
  qualificationTitle: string;
  levelBadge: string;
  awardingBody: string;
  unitCode: string;
  unitTitle: string;
  learningOutcome: string;
  assessmentCriterion: string;
  estimatedMinutes: number;
  coverImage: string;
  sourceLecture: string;
  fidelityScore: number;
  status: "draft" | "published";
  sectionsJson: LessonSection[];
  aiMetadata: LessonAiMetadata;
}

const defaultFutureFeatures = {
  simplifiedEnglishReady: true,
  translationReady: true,
  additionalExamplesReady: true,
  morePracticeQuestionsReady: true,
  aiTutorChatEnabled: true,
  voiceNarrationEnabled: true,
  accessibilityModeEnabled: true,
  difficultyAdjustmentReady: true,
};

export const SEED_LESSONS: SeedLessonInput[] = [
  {
    slug: "workplace-risk-assessment-ac-1-1",
    qualificationTitle: "Level 3 Certificate in Health & Safety in the Workplace",
    levelBadge: "RQF Level 3",
    awardingBody: "Highfield / NEBOSH Aligned",
    unitCode: "Unit 301",
    unitTitle: "Principles of Workplace Risk Assessment",
    learningOutcome:
      "LO1: Understand the principles, legal framework, and systematic steps of risk assessment in UK workplaces",
    assessmentCriterion:
      "AC 1.1: Explain the difference between a hazard and a risk, and outline the HSE five-step risk assessment process",
    estimatedMinutes: 16,
    coverImage: "/images/unit-health-safety.png",
    fidelityScore: 99,
    status: "published",
    sourceLecture: `Introduction
Every employer in Great Britain has a statutory duty to protect the health, safety, and welfare of workers and anyone else affected by their business activities. Risk assessment is the cornerstone of sensible, proportionate health and safety management — it is not about creating unnecessary paperwork, but about preventing avoidable injury and ill health.

Key Definitions
Hazard: Anything that has the potential to cause harm, including substances, machinery, working methods, floor cables, working at height, or psychosocial factors such as work-related stress.
Risk: The likelihood that a person may be harmed or suffer adverse health effects if exposed to a hazard, combined with the severity of that potential harm.
Control Measure: A practical precaution or safeguard put in place to eliminate a hazard or reduce the associated risk to a level that is as low as reasonably practicable (ALARP).
Suitable and Sufficient: The legal standard requiring a risk assessment to properly identify significant hazards, account for who may be affected, apply reasonable precautions, and remain valid over time.

Statutory Framework
Under the Health and Safety at Work etc. Act 1974 (HASAWA), employers must ensure, so far as is reasonably practicable, the health, safety, and welfare at work of all employees. Regulation 3 of the Management of Health and Safety at Work Regulations 1999 explicitly requires every employer to make a suitable and sufficient assessment of workplace risks. Organisations with five or more employees must record their significant findings in writing.

The HSE Five Steps to Risk Assessment
1. Identify the hazards by walking the workplace, inspecting equipment, reviewing accident logs, and consulting employees directly.
2. Decide who might be harmed and how, including employees, agency staff, young workers, new or expectant mothers, disabled staff, visitors, and members of the public.
3. Evaluate the risks and decide on control measures using the Hierarchy of Control (Eliminate, Substitute, Engineering controls, Administrative controls, and PPE as a last resort).
4. Record your significant findings clearly (legally required if you employ five or more people) and implement the agreed actions with clear ownership and timescales.
5. Review your risk assessment regularly and update it whenever there are significant changes to work processes, equipment, staff, or following an incident or near miss.

Important Notes
Important: Personal Protective Equipment (PPE) must always be treated as a last resort after elimination, substitution, engineering, and administrative controls have been considered.
Important: Serious workplace injuries, dangerous occurrences, and certain occupational diseases must be reported under RIDDOR 2013 (Reporting of Injuries, Diseases and Dangerous Occurrences Regulations).

Workplace Examples
Workplace Example (Office & Admin): A coiled power extension cable crossing a busy walkway between two desks is the hazard. The risk is the high likelihood of staff tripping while carrying hot drinks or archive boxes, potentially causing sprains, fractures, or scalds. Rerouting the cable under a floor trunking channel eliminates the trip hazard.
Workplace Example (Light Warehouse): A freshly mopped dispatch corridor creates a slip hazard. Placing a high-visibility warning cone is an administrative control, while scheduling cleaning outside peak trolley movements and using fast-drying absorbent equipment lowers the risk much further.

Case Study: Pennine Distribution Hub
Pennine Distribution Hub employed 42 staff across an office suite and adjacent dispatch bay. After two minor near misses involving stacked parcels leaning near a fire exit door, a supervisor conducted a fresh walk-through risk assessment with warehouse pickers. Rather than merely pinning up a reminder poster, management marked permanent yellow keep-clear floor zones, installed wall-mounted parcel racking, and reassigned cable drops overhead. Over the next twelve months, trip and obstruction near misses fell to zero, and external audit compliance reached 100%.

Common Mistakes
Common Mistake: Confusing the hazard with the risk — for example, calling "wet floor" a risk when "wet floor" is the hazard and "slipping and fracturing a wrist" is the risk.
Common Mistake: Writing a risk assessment once and filing it in a binder without sharing it with staff or reviewing it after equipment changes.
Common Mistake: Jumping straight to PPE (such as issuing bump caps or high-vis vests) without first asking whether the hazard can be physically eliminated.

Tips
Tip: To earn full credit for AC 1.1, give a crisp definition of BOTH hazard and risk, calculate how likelihood × severity informs prioritisation, and name HASAWA 1974 plus the Management Regulations 1999.

Summary
A hazard is anything with the potential to cause harm, while risk combines likelihood and severity of harm occurring. Following the HSE five steps — identify, decide who may be harmed, evaluate and control, record, and review — satisfies the Management of Health and Safety at Work Regulations 1999 and actively protects people at work.`,
    sectionsJson: [
      {
        id: "hs-intro",
        type: "introduction",
        title: "Principles of Workplace Risk Assessment",
        subtitle: "Unit 301 · LO1 · AC 1.1",
        presentationStyle: "hero-card",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Every employer in Great Britain has a statutory duty to protect the health, safety, and welfare of workers and anyone else affected by their business activities. Risk assessment is the cornerstone of sensible, proportionate health and safety management.",
        estimatedMinutes: 1,
        data: {
          overview:
            "Every employer in Great Britain has a statutory duty to protect the health, safety, and welfare of workers and anyone else affected by their business activities.",
          hook: "Complete each bite-sized stage to unlock the next — ending with a workplace hotspot check and a full Assessment Criterion quiz.",
          learningOutcome:
            "LO1: Understand the principles, legal framework, and systematic steps of risk assessment in UK workplaces",
          assessmentCriterion:
            "AC 1.1: Explain the difference between a hazard and a risk, and outline the HSE five-step risk assessment process",
          objectives: [
            "Distinguish clearly between a hazard and a risk using verbatim UK definitions",
            "Identify key statutory duties under HASAWA 1974 and MHSWR 1999",
            "Apply the HSE five-step risk assessment process and Hierarchy of Control",
            "Spot real workplace hazards in an interactive scene inspection",
          ],
          keyParagraphs: [
            "Risk assessment is the cornerstone of sensible, proportionate health and safety management — it is not about creating unnecessary paperwork, but about preventing avoidable injury and ill health.",
          ],
        },
      },
      {
        id: "hs-defs",
        type: "definition",
        title: "Core Definitions: Hazard, Risk & Control",
        subtitle: "Flip each card to inspect your tutor's exact terminology",
        presentationStyle: "flip-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Hazard: Anything that has the potential to cause harm... Risk: The likelihood that a person may be harmed... Control Measure: A practical precaution... Suitable and Sufficient: The legal standard...",
        estimatedMinutes: 2,
        data: {
          intro:
            "Click any card below to flip it and examine the exact definition preserved from your tutor's lecture notes.",
          items: [
            {
              id: "hs-d1",
              term: "Hazard",
              context: "Core Terminology",
              keyPhrase: "Potential to cause harm",
              definition:
                "Anything that has the potential to cause harm, including substances, machinery, working methods, floor cables, working at height, or psychosocial factors such as work-related stress.",
            },
            {
              id: "hs-d2",
              term: "Risk",
              context: "Core Terminology",
              keyPhrase: "Likelihood × Severity",
              definition:
                "The likelihood that a person may be harmed or suffer adverse health effects if exposed to a hazard, combined with the severity of that potential harm.",
            },
            {
              id: "hs-d3",
              term: "Control Measure",
              context: "Risk Reduction",
              keyPhrase: "As low as reasonably practicable (ALARP)",
              definition:
                "A practical precaution or safeguard put in place to eliminate a hazard or reduce the associated risk to a level that is as low as reasonably practicable (ALARP).",
            },
            {
              id: "hs-d4",
              term: "Suitable and Sufficient",
              context: "UK Legal Standard",
              keyPhrase: "Proportionate & valid over time",
              definition:
                "The legal standard requiring a risk assessment to properly identify significant hazards, account for who may be affected, apply reasonable precautions, and remain valid over time.",
            },
          ],
        },
      },
      {
        id: "hs-steps",
        type: "key-concepts",
        title: "The HSE Five Steps to Risk Assessment",
        subtitle: "Explore each statutory step one at a time",
        presentationStyle: "timeline",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "1. Identify the hazards... 2. Decide who might be harmed and how... 3. Evaluate the risks and decide on control measures... 4. Record your significant findings... 5. Review your risk assessment regularly...",
        estimatedMinutes: 3,
        data: {
          intro:
            "Switch through the five HSE steps sequentially. Every sentence preserves your tutor's exact lecture text.",
          concepts: [
            {
              id: "hs-s1",
              heading: "Identify the hazards",
              badge: "Step 1",
              body: "Identify the hazards by walking the workplace, inspecting equipment, reviewing accident logs, and consulting employees directly.",
              takeaway: "Involve frontline workers — they often notice hidden hazards first.",
            },
            {
              id: "hs-s2",
              heading: "Decide who might be harmed and how",
              badge: "Step 2",
              body: "Decide who might be harmed and how, including employees, agency staff, young workers, new or expectant mothers, disabled staff, visitors, and members of the public.",
              takeaway: "Remember vulnerable groups and non-employees entering the premises.",
            },
            {
              id: "hs-s3",
              heading: "Evaluate risks & choose controls",
              badge: "Step 3",
              body: "Evaluate the risks and decide on control measures using the Hierarchy of Control (Eliminate, Substitute, Engineering controls, Administrative controls, and PPE as a last resort).",
              takeaway: "Follow the Hierarchy of Control from top (Eliminate) to bottom (PPE).",
            },
            {
              id: "hs-s4",
              heading: "Record significant findings",
              badge: "Step 4",
              body: "Record your significant findings clearly (legally required if you employ five or more people) and implement the agreed actions with clear ownership and timescales.",
              takeaway: "Written records are mandatory for organisations with 5+ employees.",
            },
            {
              id: "hs-s5",
              heading: "Review and update regularly",
              badge: "Step 5",
              body: "Review your risk assessment regularly and update it whenever there are significant changes to work processes, equipment, staff, or following an incident or near miss.",
              takeaway: "A risk assessment is a living document, never a one-off filing exercise.",
            },
          ],
        },
      },
      {
        id: "hs-notes",
        type: "important-notes",
        title: "UK Statutory Framework & Key Rules",
        subtitle: "Legislation and critical safety callouts",
        presentationStyle: "callout-stack",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Under the Health and Safety at Work etc. Act 1974 (HASAWA)... Regulation 3 of the Management of Health and Safety at Work Regulations 1999... PPE must always be treated as a last resort... RIDDOR 2013...",
        estimatedMinutes: 2,
        data: {
          intro: "Click any callout to reveal why assessors expect you to cite this rule.",
          notes: [
            {
              id: "hs-n1",
              label: "HASAWA 1974 & MHSWR 1999",
              severity: "statutory",
              content:
                "Under the Health and Safety at Work etc. Act 1974 (HASAWA), employers must ensure, so far as is reasonably practicable, the health, safety, and welfare at work of all employees. Regulation 3 of the Management of Health and Safety at Work Regulations 1999 explicitly requires every employer to make a suitable and sufficient assessment of workplace risks.",
              revealDetail:
                "Organisations employing 5 or more people must record their significant findings in writing.",
            },
            {
              id: "hs-n2",
              label: "PPE is the Last Resort",
              severity: "warning",
              content:
                "Personal Protective Equipment (PPE) must always be treated as a last resort after elimination, substitution, engineering, and administrative controls have been considered.",
              revealDetail:
                "PPE only protects the individual wearer and fails if worn incorrectly or damaged.",
            },
            {
              id: "hs-n3",
              label: "RIDDOR 2013 Reporting",
              severity: "exam",
              content:
                "Serious workplace injuries, dangerous occurrences, and certain occupational diseases must be reported under RIDDOR 2013 (Reporting of Injuries, Diseases and Dangerous Occurrences Regulations).",
              revealDetail:
                "Reviewing accident and RIDDOR records directly feeds into Step 1 and Step 5 of risk assessment.",
            },
          ],
        },
      },
      {
        id: "hs-hotspot",
        type: "activity",
        title: "Interactive Hotspot: Spot the Workplace Hazards",
        subtitle: "Inspect the UK office & warehouse scene before checking controls",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          subtype: "hotspot",
          instructions:
            "Click all 5 pulsing markers on the workplace scene to distinguish the hazard, evaluate the risk, and view the recommended control measure from your tutor's notes.",
          hotspot: {
            imageUrl: "/images/unit-health-safety.png",
            imageAlt: "UK office and light warehouse workplace safety inspection illustration",
            sceneTitle: "Office & Dispatch Bay Walkthrough Inspection",
            pins: [
              {
                id: "pin-chair",
                xPercent: 20,
                yPercent: 48,
                label: "Ergonomic DSE Workstation",
                category: "Musculoskeletal Check",
                description:
                  "Hazard: Poorly adjusted display screen equipment and prolonged static posture. Risk: Neck, shoulder, and lower-back strain affecting administrative staff.",
                actionRequired:
                  "Apply engineering & administrative controls: adjustable chair height, eye-level screen placement, and regular screen breaks.",
              },
              {
                id: "pin-cable",
                xPercent: 49,
                yPercent: 72,
                label: "Trailing / Coiled Floor Cable",
                category: "Trip Hazard",
                description:
                  "Hazard: Power cable crossing the walkway between desk workstations. Risk: High likelihood of staff tripping while carrying hot drinks or archive boxes, leading to sprains, fractures, or scalds.",
                actionRequired:
                  "Eliminate the hazard by rerouting the cable overhead or enclosing it securely within bevelled floor cable trunking.",
              },
              {
                id: "pin-exit",
                xPercent: 56,
                yPercent: 28,
                label: "Fire Exit Route & Signage",
                category: "Emergency Egress",
                description:
                  "Hazard: Obstructed emergency exit doorway or stacked parcels nearby (as at Pennine Distribution Hub). Risk: Delayed evacuation during a fire emergency.",
                actionRequired:
                  "Maintain permanent yellow keep-clear floor markings, illuminated signage, and dedicated wall-mounted parcel racking.",
              },
              {
                id: "pin-trolley",
                xPercent: 69,
                yPercent: 44,
                label: "Loaded Parcel Trolley",
                category: "Manual Handling",
                description:
                  "Hazard: Heavy multi-tier cardboard boxes stacked on a wheeled trolley in a shared corridor. Risk: Back strain, blocked line of sight, or falling load during turns.",
                actionRequired:
                  "Stack heaviest boxes at the bottom below shoulder height, use push-rather-than-pull technique, and respect yellow aisle lanes.",
              },
              {
                id: "pin-cone",
                xPercent: 83,
                yPercent: 72,
                label: "Wet Dispatch Floor & Cone",
                category: "Slip Hazard",
                description:
                  "Hazard: Freshly mopped corridor puddle in the dispatch bay. The yellow cone is only an administrative warning — it alerts staff but does not remove the water.",
                actionRequired:
                  "Schedule mopping outside peak trolley movements and use fast-drying absorbent equipment alongside signage.",
              },
            ],
          },
        },
      },
      {
        id: "hs-workplace",
        type: "workplace-example",
        title: "UK Workplace Examples",
        subtitle: "See how hazard vs risk applies across settings",
        presentationStyle: "scenario-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Workplace Example (Office & Admin): A coiled power extension cable crossing a busy walkway... Workplace Example (Light Warehouse): A freshly mopped dispatch corridor...",
        estimatedMinutes: 2,
        data: {
          intro: "Compare both applied workplace scenarios directly from your tutor's lecture.",
          examples: [
            {
              id: "hs-wp1",
              role: "Office Administrator",
              setting: "Office & Admin Suite",
              title: "Coiled Extension Cable in Walkway",
              situation:
                "A coiled power extension cable crossing a busy walkway between two desks is the hazard.",
              application:
                "The risk is the high likelihood of staff tripping while carrying hot drinks or archive boxes, potentially causing sprains, fractures, or scalds.",
              outcome:
                "Rerouting the cable under a floor trunking channel eliminates the trip hazard completely.",
            },
            {
              id: "hs-wp2",
              role: "Dispatch Supervisor",
              setting: "Light Warehouse Corridor",
              title: "Freshly Mopped Dispatch Floor",
              situation: "A freshly mopped dispatch corridor creates a slip hazard.",
              application:
                "Placing a high-visibility warning cone is an administrative control, while scheduling cleaning outside peak trolley movements and using fast-drying absorbent equipment lowers the risk much further.",
              outcome:
                "Combines multiple Hierarchy of Control layers rather than relying solely on a warning sign.",
            },
          ],
        },
      },
      {
        id: "hs-case",
        type: "case-study",
        title: "Case Study: Pennine Distribution Hub",
        subtitle: "Turning near misses into zero incidents",
        presentationStyle: "tabs",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Pennine Distribution Hub employed 42 staff across an office suite and adjacent dispatch bay...",
        estimatedMinutes: 3,
        data: {
          organisation: "Pennine Distribution Hub",
          sector: "Logistics & Office Operations (42 Staff)",
          title: "Eliminating Fire Exit & Trip Near Misses",
          background:
            "Pennine Distribution Hub employed 42 staff across an office suite and adjacent dispatch bay. Because they employ 5 or more staff, written records of significant risk assessment findings are a legal duty.",
          challenge:
            "Two minor near misses occurred involving stacked parcels leaning near a fire exit door, alongside trailing cable drops in shared walkways.",
          actionTaken:
            "A supervisor conducted a fresh walk-through risk assessment with warehouse pickers. Rather than merely pinning up a reminder poster, management marked permanent yellow keep-clear floor zones, installed wall-mounted parcel racking, and reassigned cable drops overhead.",
          outcome:
            "Over the next twelve months, trip and obstruction near misses fell to zero, and external audit compliance reached 100%.",
          discussionPrompts: [
            {
              id: "hs-csq1",
              prompt:
                "Why was Pennine Distribution Hub legally required to document this updated assessment?",
              modelAnswer:
                "They employed 42 staff — well above the statutory threshold of 5 or more employees requiring written records of significant findings under Regulation 3 of MHSWR 1999.",
            },
            {
              id: "hs-csq2",
              prompt:
                "Why was installing racking and overhead cable drops stronger than a reminder poster?",
              modelAnswer:
                "Overhead drops and racking represent elimination and engineering controls higher up the Hierarchy of Control, whereas a poster is only a low-level administrative reminder.",
            },
          ],
        },
      },
      {
        id: "hs-flash",
        type: "flashcards",
        title: "Active Recall Flashcards",
        subtitle: "Front: Term · Back: Meaning & Workplace Example",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          instructions:
            "Flip each card to test your recall of key health & safety terms, then mark it as Mastered or Review Again.",
          cards: [
            {
              id: "hs-fc1",
              term: "Hazard",
              category: "Core Term",
              meaning:
                "Anything with the potential to cause harm (substances, equipment, cables, working at height, or stress).",
              example: "A coiled power extension cable crossing a busy office walkway.",
            },
            {
              id: "hs-fc2",
              term: "Risk",
              category: "Core Term",
              meaning:
                "The likelihood that harm will occur if exposed to a hazard, combined with the severity of that harm.",
              example:
                "High likelihood of tripping over the cable while carrying hot tea, causing sprains or scalds.",
            },
            {
              id: "hs-fc3",
              term: "ALARP",
              category: "Control Standard",
              meaning:
                "As Low As Reasonably Practicable — reducing risk through proportionate control measures balancing hazard severity against cost/effort.",
              example:
                "Installing floor cable trunking instead of merely leaving cables loose.",
            },
            {
              id: "hs-fc4",
              term: "MHSWR 1999 (Reg. 3)",
              category: "UK Legislation",
              meaning:
                "Management of Health and Safety at Work Regulations 1999 requiring suitable and sufficient risk assessments (written if 5+ staff).",
              example:
                "Pennine Distribution Hub documenting its dispatch bay findings for 42 workers.",
            },
            {
              id: "hs-fc5",
              term: "RIDDOR 2013",
              category: "UK Legislation",
              meaning:
                "Regulations requiring reporting of serious workplace injuries, dangerous occurrences, and certain occupational diseases.",
              example:
                "Reporting a specified workplace fracture and triggering Step 5 risk assessment review.",
            },
          ],
        },
      },
      {
        id: "hs-order",
        type: "activity",
        title: "Activity: Arrange the HSE Five Steps",
        subtitle: "Drag and drop the steps into the correct sequence",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          subtype: "drag-order",
          instructions:
            "Drag the cards (or click the up/down arrows) to place the HSE Five Steps to Risk Assessment in the exact order from Step 1 to Step 5.",
          dragOrder: {
            prompt: "Order the HSE Five Steps from first to last:",
            items: [
              {
                id: "hs-o1",
                label: "Identify the hazards",
                detail: "Walk the workplace, inspect equipment, review logs, consult workers.",
                correctPosition: 1,
              },
              {
                id: "hs-o2",
                label: "Decide who might be harmed and how",
                detail: "Include staff, agency workers, vulnerable groups, and visitors.",
                correctPosition: 2,
              },
              {
                id: "hs-o3",
                label: "Evaluate risks and decide on control measures",
                detail: "Apply the Hierarchy of Control from Elimination down to PPE.",
                correctPosition: 3,
              },
              {
                id: "hs-o4",
                label: "Record your significant findings",
                detail: "Document in writing (mandatory for 5+ employees) and assign actions.",
                correctPosition: 4,
              },
              {
                id: "hs-o5",
                label: "Review and update regularly",
                detail: "Revisit after process changes, new equipment, or near misses.",
                correctPosition: 5,
              },
            ],
            explanation:
              "This exact five-step sequence published by the UK Health and Safety Executive (HSE) ensures hazards are spotted before controls are selected, recorded, and reviewed.",
          },
        },
      },
      {
        id: "hs-mistakes",
        type: "common-mistakes",
        title: "Common Mistakes & Assessor Tips",
        subtitle: "Flip each pitfall to compare against best practice",
        presentationStyle: "comparison-toggle",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Common Mistake: Confusing the hazard with the risk... Writing a risk assessment once and filing it in a binder... Jumping straight to PPE...",
        estimatedMinutes: 2,
        data: {
          intro:
            "Avoid these three frequent errors in UK health and safety assessments by inspecting the best-practice contrast.",
          items: [
            {
              id: "hs-m1",
              mistake:
                "Calling 'wet floor' a risk when 'wet floor' is actually the hazard.",
              whyItMatters:
                "Assessors specifically test whether you separate the source of harm (hazard) from the likelihood & severity of injury (risk).",
              bestPractice:
                "State clearly: 'Wet floor' is the hazard; 'staff slipping and fracturing a wrist' is the risk.",
            },
            {
              id: "hs-m2",
              mistake:
                "Writing a risk assessment once and filing it in a binder without sharing or reviewing it.",
              whyItMatters:
                "Uncommunicated or outdated assessments breach Step 5 and fail to remain 'suitable and sufficient'.",
              bestPractice:
                "Brief workers directly on controls and review whenever equipment, staff, or incidents occur.",
            },
            {
              id: "hs-m3",
              mistake:
                "Jumping straight to PPE (such as bump caps or high-vis vests) as the first control measure.",
              whyItMatters:
                "PPE sits at the very bottom of the Hierarchy of Control and fails to eliminate the underlying danger.",
              bestPractice:
                "Ask first whether the hazard can be eliminated, substituted, or engineered out before issuing PPE.",
            },
          ],
        },
      },
      {
        id: "hs-quiz",
        type: "quiz",
        title: "Assessment Criterion Quiz (AC 1.1)",
        subtitle: "Includes correct explanation AND why every other option is incorrect",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 4,
        data: {
          instructions:
            "Test your mastery of AC 1.1. After checking each question, review why each incorrect option was wrong.",
          passingPercent: 75,
          questions: [
            {
              id: "hs-q1",
              prompt:
                "In a busy UK office, a coiled extension cable runs across a walkway. Which statement correctly distinguishes the hazard from the risk?",
              difficulty: "core",
              sourceReference: "Tutor Definitions & Office Example",
              explanation:
                "A hazard is the thing with potential to cause harm (the cable), while the risk combines the likelihood of someone tripping and the severity of the resulting injury.",
              options: [
                {
                  id: "hs-q1-a",
                  text: "The coiled cable is the hazard; the likelihood and severity of tripping and injuring a wrist is the risk.",
                  isCorrect: true,
                },
                {
                  id: "hs-q1-b",
                  text: "The injury is the hazard; the electrical current inside the building is the risk.",
                  isCorrect: false,
                  whyIncorrect:
                    "An injury is the outcome (harm), not the hazard itself. The physical source with potential to cause the trip is the cable.",
                },
                {
                  id: "hs-q1-c",
                  text: "Hazard and risk are identical legal terms used interchangeably under HASAWA 1974.",
                  isCorrect: false,
                  whyIncorrect:
                    "UK safety law and assessors strictly separate hazard (potential for harm) from risk (likelihood × severity).",
                },
                {
                  id: "hs-q1-d",
                  text: "The coiled cable is the risk; installing floor cable trunking is the hazard.",
                  isCorrect: false,
                  whyIncorrect:
                    "This reverses the concepts: the cable is the hazard, and floor trunking is a control measure that removes it.",
                },
              ],
            },
            {
              id: "hs-q2",
              prompt:
                "When is a UK employer legally required to record significant risk assessment findings in writing?",
              difficulty: "core",
              sourceReference: "Statutory Framework · MHSWR 1999",
              explanation:
                "Regulation 3 of the Management of Health and Safety at Work Regulations 1999 mandates written records whenever an organisation employs five or more people.",
              options: [
                {
                  id: "hs-q2-a",
                  text: "Only after a serious RIDDOR-reportable accident has occurred.",
                  isCorrect: false,
                  whyIncorrect:
                    "Risk assessment must be proactive and recorded before accidents occur, not only afterwards.",
                },
                {
                  id: "hs-q2-b",
                  text: "When the organisation employs five or more employees.",
                  isCorrect: true,
                },
                {
                  id: "hs-q2-c",
                  text: "Only in construction, manufacturing, or heavy chemical plants.",
                  isCorrect: false,
                  whyIncorrect:
                    "The five-employee rule applies across all sectors including offices, retail, care homes, and colleges.",
                },
                {
                  id: "hs-q2-d",
                  text: "Only when employing 50 or more full-time staff.",
                  isCorrect: false,
                  whyIncorrect:
                    "The statutory UK threshold is 5 or more employees (counting part-time staff too), not 50.",
                },
              ],
            },
            {
              id: "hs-q3",
              prompt:
                "In the Hierarchy of Control (Step 3), why should Personal Protective Equipment (PPE) be treated as a last resort?",
              difficulty: "applied",
              sourceReference: "Important Notes & Hierarchy of Control",
              explanation:
                "Elimination, substitution, engineering, and administrative controls tackle the hazard itself or protect everyone. PPE leaves the hazard present and only protects one wearer if used correctly.",
              options: [
                {
                  id: "hs-q3-a",
                  text: "Because employers are allowed to ignore PPE if staff sign a waiver.",
                  isCorrect: false,
                  whyIncorrect:
                    "Employers cannot waive statutory safety duties under HASAWA 1974 or ask workers to opt out of necessary PPE.",
                },
                {
                  id: "hs-q3-b",
                  text: "Because PPE is illegal inside UK offices and colleges.",
                  isCorrect: false,
                  whyIncorrect:
                    "PPE is entirely lawful and required whenever residual risk remains after higher controls are applied.",
                },
                {
                  id: "hs-q3-c",
                  text: "Because elimination, substitution, engineering, and administrative controls should be applied first to remove or reduce the hazard itself.",
                  isCorrect: true,
                },
                {
                  id: "hs-q3-d",
                  text: "Because warning posters completely replace all need for physical safeguards.",
                  isCorrect: false,
                  whyIncorrect:
                    "Warning posters are low-level administrative controls; they do not eliminate physical hazards on their own.",
                },
              ],
            },
            {
              id: "hs-q4",
              prompt:
                "Which action best reflects Step 5 of the HSE risk assessment process at Pennine Distribution Hub?",
              difficulty: "evaluation",
              sourceReference: "HSE Step 5 & Pennine Case Study",
              explanation:
                "Step 5 requires reviewing and updating the assessment regularly and whenever changes or near misses occur.",
              options: [
                {
                  id: "hs-q4-a",
                  text: "Locking the signed assessment away until an external inspector requests it five years later.",
                  isCorrect: false,
                  whyIncorrect:
                    "Filing an assessment without review is flagged in the lecture as a common mistake that breaches Step 5.",
                },
                {
                  id: "hs-q4-b",
                  text: "Re-assessing the dispatch bay with staff immediately after two near misses involving leaning parcels.",
                  isCorrect: true,
                },
                {
                  id: "hs-q4-c",
                  text: "Ignoring minor near misses because nobody needed hospital treatment.",
                  isCorrect: false,
                  whyIncorrect:
                    "Near misses are vital early warning signs that explicitly trigger a risk assessment review before serious harm happens.",
                },
                {
                  id: "hs-q4-d",
                  text: "Blaming agency pickers without inspecting storage racking capacity.",
                  isCorrect: false,
                  whyIncorrect:
                    "Effective risk management focuses on identifying and controlling systemic hazards rather than blaming individuals.",
                },
              ],
            },
          ],
        },
      },
      {
        id: "hs-refl",
        type: "reflection",
        title: "Workplace Reflection Prompt",
        subtitle: "Draft portfolio-ready evidence saved to your progress record",
        presentationStyle: "hero-card",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          prompt:
            "Identify ONE real hazard in your current workplace, college, or home-study environment. Explain the associated risk (likelihood and severity) and recommend a higher-level control measure above PPE.",
          guidingQuestions: [
            "What is the exact physical or psychosocial hazard?",
            "Who might be harmed and how (remember visitors or vulnerable individuals)?",
            "Which level of the Hierarchy of Control does your precaution sit on?",
          ],
          placeholder:
            "Example: In our reception area, wet umbrellas near the entrance create a slip hazard during rainy mornings...",
          strongResponseChecklist: [
            "Clearly separates the hazard from the resulting risk",
            "Identifies who could be harmed and how",
            "Proposes a proportionate control measure above PPE",
            "Mentions when the control should be reviewed (Step 5)",
          ],
          minWordsSuggested: 35,
        },
      },
      {
        id: "hs-summary",
        type: "summary",
        title: "Summary & Criterion Readiness",
        subtitle: "Unit 301 · LO1 · AC 1.1 Complete",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "A hazard is anything with the potential to cause harm, while risk combines likelihood and severity of harm occurring. Following the HSE five steps satisfies the Management of Health and Safety at Work Regulations 1999.",
        estimatedMinutes: 1,
        data: {
          recapIntro:
            "A hazard is anything with the potential to cause harm, while risk combines likelihood and severity of harm occurring. Following the HSE five steps satisfies the Management of Health and Safety at Work Regulations 1999 and actively protects people at work.",
          keyTakeaways: [
            "Hazard = potential to cause harm · Risk = likelihood × severity of harm occurring.",
            "HASAWA 1974 and MHSWR 1999 (Reg. 3) mandate suitable and sufficient risk assessments.",
            "Written records of significant findings are mandatory if employing 5 or more people.",
            "HSE 5 Steps: Identify → Who is harmed → Evaluate & Control → Record → Review.",
            "Apply the Hierarchy of Control — treat PPE strictly as a last resort.",
          ],
          criterionChecklist: [
            "I can explain the exact difference between a hazard and a risk with examples",
            "I can outline all five HSE risk assessment steps in sequence",
            "I can name HASAWA 1974, MHSWR 1999, and RIDDOR 2013 in my written evidence",
          ],
          nextStepHint:
            "Move on to the next interactive lesson or view your quiz score & saved reflection on the Progress Dashboard.",
          closingNote:
            "Assessor Tip: Pair your definitions of hazard and risk with a concrete workplace illustration to earn full marks for AC 1.1.",
        },
      },
    ],
    aiMetadata: {
      provider: "qualcraft-deterministic-nlp",
      modelLabel: "QualCraft Fidelity Engine v2.4 (Strict Verbatim)",
      generatedAt: "2026-03-15T10:00:00.000Z",
      wordCount: 598,
      totalSentences: 29,
      preservedSentences: 29,
      sectionCount: 13,
      activityCount: 5,
      strictVerbatimMode: true,
      futureFeatures: defaultFutureFeatures,
    },
  },
  {
    slug: "person-centred-values-adult-care-ac-2-1",
    qualificationTitle: "Level 3 Diploma in Adult Care",
    levelBadge: "RQF Level 3",
    awardingBody: "NCFE CACHE / City & Guilds",
    unitCode: "Unit 302",
    unitTitle: "Person-Centred Values and Active Participation",
    learningOutcome:
      "LO2: Understand how to implement person-centred values and promote active participation in adult care",
    assessmentCriterion:
      "AC 2.1: Define person-centred values and explain how active participation promotes dignity, independence, and wellbeing",
    estimatedMinutes: 14,
    coverImage: "/images/unit-adult-care.png",
    fidelityScore: 100,
    status: "published",
    sourceLecture: `Introduction
Person-centred care places the individual at the very heart of every decision affecting their daily life, health, and support plan. Rather than expecting people to fit neatly into rigid institutional routines, UK adult care practitioners adapt support around the person's unique history, preferences, culture, and aspirations.

Key Definitions
Person-Centred Values: Core principles guiding care practice — individuality, rights, choice, privacy, independence, dignity, respect, and partnership — ensuring every person is treated as a unique human being.
Active Participation: A way of working that recognises an individual's right to participate in the activities and relationships of everyday life as independently as possible, treating them as an active partner rather than a passive recipient.
Informed Consent: Agreement given freely by an individual who has received clear, accessible information about their options, benefits, and risks, and who has the mental capacity to decide.
Care Act 2014 Wellbeing Principle: The statutory duty requiring local authorities and care providers to promote an individual's physical, mental, and emotional wellbeing, personal dignity, and control over day-to-day life.

Core Values in Practice
Individuality acknowledges that no two people share the exact same life story or routine. Privacy safeguards both personal physical space (knocking before entering) and confidential care records. Dignity means upholding self-worth and avoiding humiliating shortcuts even during busy shifts. Partnership builds genuine collaboration between the individual, families, advocates, and multidisciplinary professionals.

Important Notes
Important: Under the Mental Capacity Act 2005, always begin with the presumption of capacity. Making an unwise decision does not mean a person lacks capacity to make that choice.
Important: Active participation means doing things WITH a person, not doing everything FOR them — even if doing it yourself would finish the task five minutes faster.

Real-world Scenario: Oakwood Residential Home
Arthur, aged 82 and a retired carpenter, moved into Oakwood Residential Home following mild mobility loss after hip surgery. Previously, busy morning staff laid out his clothes automatically and made his tea in the kitchen without asking. After a person-centred care plan review, support worker Maya adapted the morning routine: Arthur chooses his shirt the evening before, uses an adapted kettle tipper to pour his own tea safely, and leads a weekly sanding and bird-box repair table in the garden lounge. Within six weeks, Arthur's confidence, grip strength, and appetite improved significantly.

Common Mistakes
Common Mistake: Taking over simple daily tasks (like buttoning a shirt or choosing meal options) solely to save time during shift handover.
Common Mistake: Sharing a resident's personal medical information loudly across a communal dining area, undermining both privacy and dignity.

Tips
Tip: Remember the eight person-centred values using real examples from your care setting — assessors look for evidence that you empower choice while balancing positive risk-taking safely.

Summary
Person-centred values and active participation transform care from task-focused routines into empowering partnerships. Grounded in the Care Act 2014 and Mental Capacity Act 2005, supporting individuals to do things with you preserves dignity, independence, and emotional wellbeing.`,
    sectionsJson: [
      {
        id: "ac-intro",
        type: "introduction",
        title: "Person-Centred Values & Active Participation",
        subtitle: "Unit 302 · LO2 · AC 2.1",
        presentationStyle: "hero-card",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Person-centred care places the individual at the very heart of every decision affecting their daily life, health, and support plan.",
        estimatedMinutes: 1,
        data: {
          overview:
            "Person-centred care places the individual at the very heart of every decision affecting their daily life, health, and support plan.",
          hook: "Discover how doing things WITH individuals — rather than FOR them — transforms adult social care outcomes.",
          learningOutcome:
            "LO2: Understand how to implement person-centred values and promote active participation in adult care",
          assessmentCriterion:
            "AC 2.1: Define person-centred values and explain how active participation promotes dignity, independence, and wellbeing",
          objectives: [
            "Recall the eight core person-centred values in UK adult care",
            "Define active participation and informed consent verbatim",
            "Connect practice to the Care Act 2014 and Mental Capacity Act 2005",
            "Apply values to a staged residential care scenario",
          ],
          keyParagraphs: [
            "Rather than expecting people to fit neatly into rigid institutional routines, UK adult care practitioners adapt support around the person's unique history, preferences, culture, and aspirations.",
          ],
        },
      },
      {
        id: "ac-defs",
        type: "definition",
        title: "Core Adult Care Terminology",
        subtitle: "Click to expand each tutor-written definition",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Person-Centred Values... Active Participation... Informed Consent... Care Act 2014 Wellbeing Principle...",
        estimatedMinutes: 2,
        data: {
          intro: "Every definition below is preserved accurately from your Level 3 lecture notes.",
          items: [
            {
              id: "ac-d1",
              term: "Person-Centred Values",
              context: "8 Core Principles",
              keyPhrase: "Individuality, rights, choice, privacy, independence, dignity, respect, partnership",
              definition:
                "Core principles guiding care practice — individuality, rights, choice, privacy, independence, dignity, respect, and partnership — ensuring every person is treated as a unique human being.",
            },
            {
              id: "ac-d2",
              term: "Active Participation",
              context: "Empowerment",
              keyPhrase: "Active partner, not passive recipient",
              definition:
                "A way of working that recognises an individual's right to participate in the activities and relationships of everyday life as independently as possible, treating them as an active partner rather than a passive recipient.",
            },
            {
              id: "ac-d3",
              term: "Informed Consent",
              context: "Rights & Choice",
              keyPhrase: "Freely given with accessible info",
              definition:
                "Agreement given freely by an individual who has received clear, accessible information about their options, benefits, and risks, and who has the mental capacity to decide.",
            },
            {
              id: "ac-d4",
              term: "Care Act 2014 Wellbeing Principle",
              context: "UK Statute",
              keyPhrase: "Dignity & day-to-day control",
              definition:
                "The statutory duty requiring local authorities and care providers to promote an individual's physical, mental, and emotional wellbeing, personal dignity, and control over day-to-day life.",
            },
          ],
        },
      },
      {
        id: "ac-concepts",
        type: "key-concepts",
        title: "Four Pillars of Everyday Care Practice",
        subtitle: "Select each tab to explore without walls of text",
        presentationStyle: "tabs",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Individuality acknowledges... Privacy safeguards... Dignity means... Partnership builds...",
        estimatedMinutes: 2,
        data: {
          intro: "Explore how abstract values translate into observable support worker behaviours.",
          concepts: [
            {
              id: "ac-c1",
              heading: "Individuality",
              badge: "Value 1",
              body: "Individuality acknowledges that no two people share the exact same life story or routine.",
              takeaway: "Honour morning preferences, cultural habits, hobbies, and dietary choices.",
            },
            {
              id: "ac-c2",
              heading: "Privacy",
              badge: "Value 2",
              body: "Privacy safeguards both personal physical space (knocking before entering) and confidential care records.",
              takeaway: "Never discuss medical or personal care details loudly in communal spaces.",
            },
            {
              id: "ac-c3",
              heading: "Dignity",
              badge: "Value 3",
              body: "Dignity means upholding self-worth and avoiding humiliating shortcuts even during busy shifts.",
              takeaway: "Close curtains/doors, explain each step gently, and address people by their preferred name.",
            },
            {
              id: "ac-c4",
              heading: "Partnership",
              badge: "Value 4",
              body: "Partnership builds genuine collaboration between the individual, families, advocates, and multidisciplinary professionals.",
              takeaway: "Co-produce care plans with the person instead of writing plans about them.",
            },
          ],
        },
      },
      {
        id: "ac-scenario",
        type: "real-world-scenario",
        title: "Real-world Scenario: Arthur at Oakwood Home",
        subtitle: "Follow how a small routine shift restored independence",
        presentationStyle: "step-by-step",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Arthur, aged 82 and a retired carpenter, moved into Oakwood Residential Home following mild mobility loss after hip surgery...",
        estimatedMinutes: 3,
        data: {
          setting: "Oakwood Residential Home, UK",
          role: "Adult Care Support Worker (Maya)",
          imageUrl: "/images/unit-adult-care.png",
          summary:
            "Arthur, aged 82 and a retired carpenter, moved into Oakwood Residential Home following mild mobility loss after hip surgery.",
          stages: [
            {
              id: "ac-st1",
              label: "Stage 1: Task-Focused Routine",
              narrative:
                "Previously, busy morning staff laid out his clothes automatically and made his tea in the kitchen without asking.",
              question: "Which values were being unintentionally eroded?",
              revealedInsight:
                "Choice, independence, and active participation — Arthur was treated as a passive recipient purely to save staff time.",
            },
            {
              id: "ac-st2",
              label: "Stage 2: Person-Centred Adjustment",
              narrative:
                "After a person-centred care plan review, support worker Maya adapted the morning routine: Arthur chooses his shirt the evening before, uses an adapted kettle tipper to pour his own tea safely, and leads a weekly sanding and bird-box repair table in the garden lounge.",
              question: "How does the adapted kettle tipper reflect positive risk-taking?",
              revealedInsight:
                "Instead of removing independence to avoid spills, a proportionate aid enables Arthur to do the task WITH support safely.",
            },
            {
              id: "ac-st3",
              label: "Stage 3: Measurable Wellbeing Outcome",
              narrative:
                "Within six weeks, Arthur's confidence, grip strength, and appetite improved significantly.",
              question: "Which UK law links directly to these improvements?",
              revealedInsight:
                "The Care Act 2014 Wellbeing Principle — physical, mental, and emotional wellbeing increased alongside personal control over day-to-day life.",
            },
          ],
        },
      },
      {
        id: "ac-blanks",
        type: "activity",
        title: "Activity: Fill in the Blanks",
        subtitle: "Complete verbatim principles from your lecture",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          subtype: "fill-blanks",
          instructions:
            "Tap a word from the bank (or type directly) to complete these exact tutor lecture sentences. One word is an unused distractor.",
          fillBlanks: {
            contextTitle: "Statutory & Practice Principles",
            wordBank: ["capacity", "partnership", "unwise", "recipient", "compliance"],
            blanks: [
              {
                id: "ac-b1",
                before: "Active participation treats the individual as an active partner rather than a passive ",
                answer: "recipient",
                after: ".",
                hint: "Someone who simply receives care without involvement",
              },
              {
                id: "ac-b2",
                before: "Under the Mental Capacity Act 2005, always begin with the presumption of ",
                answer: "capacity",
                after: ".",
                hint: "Ability to make a specific decision at the time",
              },
              {
                id: "ac-b3",
                before: "Making an ",
                answer: "unwise",
                after: " decision does not mean a person lacks capacity to make that choice.",
                hint: "A choice staff might personally disagree with",
              },
              {
                id: "ac-b4",
                before: "Genuine ",
                answer: "partnership",
                after: " builds collaboration between the individual, families, advocates, and professionals.",
                hint: "Working together on equal footing",
              },
            ],
            explanation:
              "Every completed sentence matches your tutor's Level 3 Adult Care lecture verbatim.",
          },
        },
      },
      {
        id: "ac-tf",
        type: "activity",
        title: "Activity: True or False Check",
        subtitle: "Verify key safeguarding & capacity myths",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          subtype: "true-false",
          instructions: "Decide whether each statement reflects UK person-centred care standards.",
          trueFalse: {
            statements: [
              {
                id: "ac-tf1",
                statement:
                  "Active participation means doing things WITH a person rather than FOR them, even if doing it yourself would save five minutes.",
                isTrue: true,
                explanation:
                  "True — taking over tasks for speed undermines independence, confidence, and physical capability.",
              },
              {
                id: "ac-tf2",
                statement:
                  "If an older adult makes a choice that support workers consider unwise, that automatically proves the person lacks mental capacity.",
                isTrue: false,
                explanation:
                  "False — under the Mental Capacity Act 2005, individuals with capacity have the right to make unwise decisions.",
              },
              {
                id: "ac-tf3",
                statement:
                  "Calling out a resident's medication notes across a busy dining room is acceptable if it helps staff finish handover faster.",
                isTrue: false,
                explanation:
                  "False — this breaches both privacy and dignity and is specifically flagged as a common mistake in your lecture.",
              },
            ],
          },
        },
      },
      {
        id: "ac-flash",
        type: "flashcards",
        title: "Quick Recall Flashcards",
        subtitle: "Master the terminology before your quiz",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          instructions: "Flip each card and track which concepts you have mastered.",
          cards: [
            {
              id: "ac-fc1",
              term: "Active Participation",
              category: "Core Practice",
              meaning:
                "Supporting individuals to participate in everyday activities and relationships as independently as possible.",
              example: "Arthur pouring his own tea safely with an adapted kettle tipper.",
            },
            {
              id: "ac-fc2",
              term: "Informed Consent",
              category: "Rights",
              meaning:
                "Freely given agreement based on clear, accessible information about options, benefits, and risks.",
              example: "Explaining morning personal care choices calmly before providing assistance.",
            },
            {
              id: "ac-fc3",
              term: "Presumption of Capacity",
              category: "Mental Capacity Act 2005",
              meaning:
                "Every adult must be assumed to have capacity to make a decision unless proven otherwise.",
              example: "Respecting a resident's personal preference even if it seems eccentric.",
            },
          ],
        },
      },
      {
        id: "ac-quiz",
        type: "quiz",
        title: "Criterion Quiz (AC 2.1)",
        subtitle: "Instant feedback with explanations for every distractor",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          instructions: "Answer all 3 questions to unlock your lesson summary.",
          passingPercent: 70,
          questions: [
            {
              id: "ac-q1",
              prompt:
                "At Oakwood Residential Home, which change best demonstrates 'active participation' for Arthur?",
              difficulty: "applied",
              sourceReference: "Oakwood Scenario",
              explanation:
                "Providing an adapted kettle tipper enables Arthur to participate independently with proportionate support rather than having tasks done for him.",
              options: [
                {
                  id: "ac-q1-a",
                  text: "Providing an adapted kettle tipper so Arthur can safely pour his own tea.",
                  isCorrect: true,
                },
                {
                  id: "ac-q1-b",
                  text: "Making tea for Arthur in the kitchen each morning to keep the routine quick.",
                  isCorrect: false,
                  whyIncorrect:
                    "Doing everything for Arthur removes his agency and turns him into a passive recipient.",
                },
                {
                  id: "ac-q1-c",
                  text: "Choosing his shirt automatically without checking his preference.",
                  isCorrect: false,
                  whyIncorrect:
                    "Selecting clothing without asking denies individuality and everyday choice.",
                },
                {
                  id: "ac-q1-d",
                  text: "Banning him from woodworking completely due to his age.",
                  isCorrect: false,
                  whyIncorrect:
                    "Risk-averse bans harm emotional wellbeing and contradict his personal life history as a retired carpenter.",
                },
              ],
            },
            {
              id: "ac-q2",
              prompt:
                "Under the Mental Capacity Act 2005, what is the correct starting assumption when supporting an adult to make a decision?",
              difficulty: "core",
              sourceReference: "Important Notes · MCA 2005",
              explanation:
                "Staff must always start from the presumption that the adult has capacity unless an assessment establishes otherwise.",
              options: [
                {
                  id: "ac-q2-a",
                  text: "Assume the person lacks capacity until their family signs a consent form.",
                  isCorrect: false,
                  whyIncorrect:
                    "Families cannot override an adult's presumption of capacity simply due to age or care setting.",
                },
                {
                  id: "ac-q2-b",
                  text: "Presume the person has capacity unless proven otherwise.",
                  isCorrect: true,
                },
                {
                  id: "ac-q2-c",
                  text: "Override capacity whenever a decision appears slightly unwise.",
                  isCorrect: false,
                  whyIncorrect:
                    "The MCA 2005 explicitly protects the right of individuals with capacity to make unwise decisions.",
                },
                {
                  id: "ac-q2-d",
                  text: "Restrict independent choices to residents under 70 years old.",
                  isCorrect: false,
                  whyIncorrect:
                    "Capacity is decision-specific and never determined purely by age or diagnosis.",
                },
              ],
            },
            {
              id: "ac-q3",
              prompt:
                "Which two dimensions does the person-centred value of 'Privacy' safeguard in adult care?",
              difficulty: "core",
              sourceReference: "Core Values in Practice",
              explanation:
                "Your tutor's lecture specifies that privacy protects both physical personal space (e.g. knocking before entering) and confidential care records.",
              options: [
                {
                  id: "ac-q3-a",
                  text: "Only locked filing cabinets in the manager's office.",
                  isCorrect: false,
                  whyIncorrect:
                    "Record confidentiality is only half of privacy — physical space and dignity during care matter equally.",
                },
                {
                  id: "ac-q3-b",
                  text: "Both personal physical space and confidential care records.",
                  isCorrect: true,
                },
                {
                  id: "ac-q3-c",
                  text: "Keeping residents isolated from social activities permanently.",
                  isCorrect: false,
                  whyIncorrect:
                    "Privacy respects boundaries and choice; it never justifies forced isolation from community life.",
                },
                {
                  id: "ac-q3-d",
                  text: "Staff break room conversations and shift rotas.",
                  isCorrect: false,
                  whyIncorrect:
                    "Person-centred privacy centres on the individual receiving care, not staff break arrangements.",
                },
              ],
            },
          ],
        },
      },
      {
        id: "ac-summary",
        type: "summary",
        title: "Lesson Summary & Next Steps",
        subtitle: "Unit 302 · LO2 · AC 2.1 Complete",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Person-centred values and active participation transform care from task-focused routines into empowering partnerships.",
        estimatedMinutes: 1,
        data: {
          recapIntro:
            "Person-centred values and active participation transform care from task-focused routines into empowering partnerships. Grounded in the Care Act 2014 and Mental Capacity Act 2005, supporting individuals to do things with you preserves dignity, independence, and emotional wellbeing.",
          keyTakeaways: [
            "8 Values: Individuality, rights, choice, privacy, independence, dignity, respect, and partnership.",
            "Active participation = working WITH a person as an active partner, not doing everything FOR them.",
            "Care Act 2014 mandates promoting physical, mental, and emotional wellbeing.",
            "Mental Capacity Act 2005 begins with the presumption of capacity.",
          ],
          criterionChecklist: [
            "I can define person-centred values and active participation clearly",
            "I can explain informed consent and presumption of capacity",
            "I can link examples like Oakwood Home to dignity and wellbeing",
          ],
          closingNote:
            "Well done! Continue to explore Leadership & Management or UK GDPR next.",
        },
      },
    ],
    aiMetadata: {
      provider: "qualcraft-deterministic-nlp",
      modelLabel: "QualCraft Fidelity Engine v2.4 (Strict Verbatim)",
      generatedAt: "2026-03-18T11:30:00.000Z",
      wordCount: 448,
      totalSentences: 21,
      preservedSentences: 21,
      sectionCount: 9,
      activityCount: 4,
      strictVerbatimMode: true,
      futureFeatures: defaultFutureFeatures,
    },
  },
  {
    slug: "situational-leadership-motivation-ac-1-2",
    qualificationTitle: "Level 5 Diploma in Leadership & Management",
    levelBadge: "RQF Level 5",
    awardingBody: "CMI / ILM Aligned",
    unitCode: "Unit 504",
    unitTitle: "Situational Leadership and Team Motivation",
    learningOutcome:
      "LO1: Critically evaluate leadership styles and motivational frameworks in modern UK organisations",
    assessmentCriterion:
      "AC 1.2: Apply Hersey and Blanchard's Situational Leadership model and Herzberg's Two-Factor Theory to hybrid teams",
    estimatedMinutes: 15,
    coverImage: "/images/unit-business-leadership.png",
    fidelityScore: 99,
    status: "published",
    sourceLecture: `Introduction
No single leadership style works effectively for every individual or every task. High-performing UK managers diagnose each colleague's current competence and commitment for a specific task and flex their balance of directive and supportive behaviour accordingly.

Key Definitions
Situational Leadership (Hersey-Blanchard): A contingency model stating that effective leaders adapt across four styles — Directing (S1), Coaching (S2), Supporting (S3), and Delegating (S4) — according to follower task readiness.
Hygiene Factors (Herzberg): Extrinsic workplace conditions such as fair pay, job security, company policy, supervision quality, and safe working conditions whose absence causes dissatisfaction, though improving them alone does not create lasting motivation.
Motivators (Herzberg): Intrinsic drivers such as meaningful achievement, recognition, responsibility, personal growth, and advancement that actively foster job satisfaction and discretionary effort.
Directive Behaviour: Clearly defining what needs to be done, how it should be completed, by when, and closely monitoring progress.
Supportive Behaviour: Encouraging two-way dialogue, listening actively, praising progress, and involving colleagues in problem-solving.

The Four Situational Leadership Styles
S1 Directing (High Directive, Low Supportive): Best suited to enthusiastic beginners who have low task competence but high initial commitment.
S2 Coaching (High Directive, High Supportive): Ideal for disillusioned learners experiencing a dip in motivation as task complexity becomes clear — provide clear direction alongside encouragement.
S3 Supporting (Low Directive, High Supportive): Suited to capable but cautious performers who possess technical skill yet lack confidence to act alone.
S4 Delegating (Low Directive, Low Supportive): Best for self-reliant achievers demonstrating both high competence and high commitment on that specific task.

Workplace Decision Case
A newly promoted data analyst joined a hybrid marketing team in Leeds. She writes advanced Python scripts effortlessly (high competence on analytics) but has never led a live client QBR presentation before (low competence, nervous confidence on presenting). A skilled manager delegates her technical dashboard build (S4) while applying a Directing/Coaching style (S1–S2) to rehearse her first client deck.

Tips
Tip: Level 5 assessments demand critical evaluation — remember that readiness is TASK-specific, not a permanent label on a person.

Summary
Blending Hersey-Blanchard's flexible styles with Herzberg's Two-Factor Theory ensures managers remove dissatisfaction (hygiene factors) while cultivating autonomy, recognition, and growth (motivators) tailored to each team member's task readiness.`,
    sectionsJson: [
      {
        id: "lm-intro",
        type: "introduction",
        title: "Situational Leadership & Team Motivation",
        subtitle: "Unit 504 · LO1 · AC 1.2",
        presentationStyle: "hero-card",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "No single leadership style works effectively for every individual or every task.",
        estimatedMinutes: 1,
        data: {
          overview:
            "No single leadership style works effectively for every individual or every task. High-performing UK managers diagnose each colleague's current competence and commitment for a specific task and flex their balance of directive and supportive behaviour accordingly.",
          learningOutcome:
            "LO1: Critically evaluate leadership styles and motivational frameworks in modern UK organisations",
          assessmentCriterion:
            "AC 1.2: Apply Hersey and Blanchard's Situational Leadership model and Herzberg's Two-Factor Theory to hybrid teams",
          objectives: [
            "Match S1–S4 styles to follower task competence and commitment",
            "Distinguish Herzberg's hygiene factors from intrinsic motivators",
            "Make a live leadership decision for a hybrid UK team member",
          ],
          keyParagraphs: [
            "Readiness is always task-specific — the same colleague can require S4 Delegating on one deliverable and S1 Directing on an unfamiliar task.",
          ],
        },
      },
      {
        id: "lm-styles",
        type: "key-concepts",
        title: "Hersey-Blanchard Four Leadership Styles (S1–S4)",
        subtitle: "Expand each style to compare directive vs supportive balance",
        presentationStyle: "accordion",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource: "S1 Directing... S2 Coaching... S3 Supporting... S4 Delegating...",
        estimatedMinutes: 3,
        data: {
          intro: "Open each accordion row to inspect exact conditions for deploying S1 through S4.",
          concepts: [
            {
              id: "lm-s1",
              heading: "S1 Directing (High Directive, Low Supportive)",
              badge: "S1",
              body: "Best suited to enthusiastic beginners who have low task competence but high initial commitment.",
              takeaway: "Give structured instructions, clear milestones, and crisp expectations.",
            },
            {
              id: "lm-s2",
              heading: "S2 Coaching (High Directive, High Supportive)",
              badge: "S2",
              body: "Ideal for disillusioned learners experiencing a dip in motivation as task complexity becomes clear — provide clear direction alongside encouragement.",
              takeaway: "Explain the 'why', invite questions, and reinforce small wins.",
            },
            {
              id: "lm-s3",
              heading: "S3 Supporting (Low Directive, High Supportive)",
              badge: "S3",
              body: "Suited to capable but cautious performers who possess technical skill yet lack confidence to act alone.",
              takeaway: "Facilitate decisions together and boost self-belief rather than micromanaging.",
            },
            {
              id: "lm-s4",
              heading: "S4 Delegating (Low Directive, Low Supportive)",
              badge: "S4",
              body: "Best for self-reliant achievers demonstrating both high competence and high commitment on that specific task.",
              takeaway: "Agree on the outcome and grant genuine autonomy.",
            },
          ],
        },
      },
      {
        id: "lm-match",
        type: "activity",
        title: "Activity: Match Models & Terms",
        subtitle: "Connect each framework concept with its lecture definition",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          subtype: "matching",
          instructions:
            "Select a term on the left, then pair it with its accurate definition from the tutor's notes on the right.",
          matching: {
            leftHeading: "Leadership Term",
            rightHeading: "Tutor Definition",
            pairs: [
              {
                id: "lm-p1",
                left: "Hygiene Factors",
                right:
                  "Pay, security, and policy — their absence causes dissatisfaction, but alone they don't sustain high motivation.",
              },
              {
                id: "lm-p2",
                left: "Intrinsic Motivators",
                right:
                  "Achievement, recognition, responsibility, and growth that actively foster satisfaction and discretionary effort.",
              },
              {
                id: "lm-p3",
                left: "S3 Supporting",
                right:
                  "Low directive, high supportive — used when a colleague is technically skilled yet cautious or hesitant.",
              },
              {
                id: "lm-p4",
                left: "S4 Delegating",
                right:
                  "Low directive, low supportive — grants autonomy to colleagues high in both competence and commitment.",
              },
            ],
          },
        },
      },
      {
        id: "lm-decision",
        type: "activity",
        title: "Activity: Hybrid Team Decision Maker",
        subtitle: "Choose the optimal managerial approach",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          subtype: "scenario-decision",
          instructions:
            "Read the Leeds hybrid marketing team case from your lecture and select the best leadership response.",
          scenarioDecision: {
            role: "Head of Marketing Analytics (Leeds)",
            scenario:
              "A newly promoted data analyst writes advanced Python scripts effortlessly (high competence on analytics) but has never led a live client QBR presentation before (low competence, nervous confidence on presenting).",
            question: "How should you lead her across BOTH tasks this week?",
            options: [
              {
                id: "lm-dec1",
                label: "Flex styles per task: S4 on Python + S1/S2 on presentation",
                description:
                  "Delegate the dashboard build autonomously (S4) while providing clear structure, rehearsal, and encouragement for her first client deck (S1–S2).",
                isBest: true,
                feedback:
                  "Spot on! Hersey & Blanchard emphasise that readiness is task-specific, never a fixed label on an individual.",
                consequence:
                  "She avoids feeling micromanaged on her strength while feeling supported and prepared for her first client pitch.",
              },
              {
                id: "lm-dec2",
                label: "Apply S4 Delegating to everything because she was promoted",
                description:
                  "Leave her completely alone for both the Python build and the live client QBR so she 'learns by swimming'.",
                isBest: false,
                feedback:
                  "Risky! Delegating a high-stakes unfamiliar task without scaffolding abandons the learner and spikes anxiety.",
                consequence:
                  "Lower presentation quality, avoidable stress, and damaged confidence.",
              },
              {
                id: "lm-dec3",
                label: "Apply S1 Directing to every single task she performs",
                description:
                  "Check every line of her Python code daily AND script every word of her QBR slides.",
                isBest: false,
                feedback:
                  "Micromanaging her proven Python strength undermines intrinsic motivators (autonomy & recognition) under Herzberg's model.",
                consequence:
                  "Disengagement and frustration from a high-potential team member.",
              },
            ],
          },
        },
      },
      {
        id: "lm-tips",
        type: "tips",
        title: "Level 5 Critical Evaluation Tips",
        subtitle: "Distinction-level assessment guidance",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Level 5 assessments demand critical evaluation — remember that readiness is TASK-specific, not a permanent label on a person.",
        estimatedMinutes: 1,
        data: {
          tips: [
            {
              id: "lm-t1",
              category: "Level 5 Evaluation",
              tip: "Remember that readiness is TASK-specific, not a permanent label on a person.",
              whyHelpful:
                "Demonstrates nuanced CMI/ILM Level 5 analysis rather than superficial stereotyping.",
            },
            {
              id: "lm-t2",
              category: "Synthesis",
              tip: "Combine Herzberg with Situational Leadership: fair pay removes dissatisfaction, while S4 autonomy and recognition fuel lasting intrinsic drive.",
              whyHelpful: "Integrates both frameworks seamlessly for AC 1.2.",
            },
          ],
        },
      },
      {
        id: "lm-quiz",
        type: "quiz",
        title: "Criterion Quiz (AC 1.2)",
        subtitle: "Check mastery with detailed distractor explanations",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 3,
        data: {
          instructions: "Answer both applied questions and inspect the feedback for every option.",
          passingPercent: 70,
          questions: [
            {
              id: "lm-q1",
              prompt:
                "Under Herzberg's Two-Factor Theory, a company raises base salaries to match market rates but gives employees zero autonomy, recognition, or career growth. What outcome does Herzberg predict?",
              difficulty: "evaluation",
              sourceReference: "Herzberg Definitions",
              explanation:
                "Fair pay is a hygiene factor: fixing it removes active dissatisfaction, but without intrinsic motivators (autonomy, recognition, growth), long-term motivation remains flat.",
              options: [
                {
                  id: "lm-q1-a",
                  text: "Pay dissatisfaction is removed, yet sustained high motivation is unlikely without intrinsic motivators.",
                  isCorrect: true,
                },
                {
                  id: "lm-q1-b",
                  text: "Employees will permanently display peak discretionary effort purely because pay is competitive.",
                  isCorrect: false,
                  whyIncorrect:
                    "Herzberg classifies pay as a hygiene factor, not an intrinsic motivator generating lasting enthusiasm.",
                },
                {
                  id: "lm-q1-c",
                  text: "Hygiene factors have zero influence on whether staff become dissatisfied.",
                  isCorrect: false,
                  whyIncorrect:
                    "Inadequate hygiene factors directly cause dissatisfaction and turnover — they are necessary baseline conditions.",
                },
                {
                  id: "lm-q1-d",
                  text: "Autonomy and recognition are classified as negative hygiene barriers.",
                  isCorrect: false,
                  whyIncorrect:
                    "Autonomy, responsibility, and recognition are core intrinsic motivators in Herzberg's framework.",
                },
              ],
            },
            {
              id: "lm-q2",
              prompt:
                "A hybrid team member started a new project excitedly, but after hitting complex setbacks their motivation has dipped while they are still developing skill. Which Hersey-Blanchard style fits best?",
              difficulty: "applied",
              sourceReference: "Four Situational Leadership Styles",
              explanation:
                "S2 Coaching provides both high direction (to close the skill gap) and high support (to rebuild dipped confidence and motivation).",
              options: [
                {
                  id: "lm-q2-a",
                  text: "S1 Directing (high direction, low support)",
                  isCorrect: false,
                  whyIncorrect:
                    "Low support neglects the motivation dip experienced by a disillusioned learner.",
                },
                {
                  id: "lm-q2-b",
                  text: "S2 Coaching (high direction, high support)",
                  isCorrect: true,
                },
                {
                  id: "lm-q2-c",
                  text: "S4 Delegating (low direction, low support)",
                  isCorrect: false,
                  whyIncorrect:
                    "S4 only works when both competence AND commitment are already high.",
                },
                {
                  id: "lm-q2-d",
                  text: "Laissez-faire non-intervention",
                  isCorrect: false,
                  whyIncorrect:
                    "Withdrawing support entirely during setbacks is not part of effective S2 coaching.",
                },
              ],
            },
          ],
        },
      },
      {
        id: "lm-summary",
        type: "summary",
        title: "Summary & Readiness",
        subtitle: "Unit 504 · LO1 · AC 1.2 Complete",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Blending Hersey-Blanchard's flexible styles with Herzberg's Two-Factor Theory ensures managers remove dissatisfaction while cultivating autonomy.",
        estimatedMinutes: 1,
        data: {
          recapIntro:
            "Blending Hersey-Blanchard's flexible styles with Herzberg's Two-Factor Theory ensures managers remove dissatisfaction (hygiene factors) while cultivating autonomy, recognition, and growth (motivators) tailored to each team member's task readiness.",
          keyTakeaways: [
            "S1 Directing, S2 Coaching, S3 Supporting, S4 Delegating depend on task-specific readiness.",
            "Hygiene factors remove dissatisfaction; motivators create active engagement.",
            "Great hybrid leaders flex their style across different tasks for the very same person.",
          ],
          criterionChecklist: [
            "I can critically apply S1–S4 styles to real workplace tasks",
            "I can distinguish Herzberg's hygiene factors from intrinsic motivators",
          ],
          closingNote: "Ready for Unit 203 UK GDPR or return to the Tutor Studio to customise this lesson.",
        },
      },
    ],
    aiMetadata: {
      provider: "qualcraft-deterministic-nlp",
      modelLabel: "QualCraft Fidelity Engine v2.4 (Strict Verbatim)",
      generatedAt: "2026-03-20T09:15:00.000Z",
      wordCount: 382,
      totalSentences: 17,
      preservedSentences: 17,
      sectionCount: 7,
      activityCount: 3,
      strictVerbatimMode: true,
      futureFeatures: defaultFutureFeatures,
    },
  },
  {
    slug: "uk-gdpr-data-protection-principles-ac-3-1",
    qualificationTitle: "Level 2 Certificate in Principles of Business Administration",
    levelBadge: "RQF Level 2",
    awardingBody: "TQUK / NCFE",
    unitCode: "Unit 203",
    unitTitle: "UK GDPR & Data Protection Principles in Practice",
    learningOutcome:
      "LO3: Understand how to handle personal data lawfully and securely in an administrative environment",
    assessmentCriterion:
      "AC 3.1: Outline the seven UK GDPR principles and explain the 72-hour data breach reporting rule to the ICO",
    estimatedMinutes: 11,
    coverImage: "/images/unit-gdpr-digital.png",
    fidelityScore: 100,
    status: "published",
    sourceLecture: `Introduction
Every UK organisation handling customer emails, employee payroll, learner files, or CCTV footage must comply with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. Independent regulation and enforcement are carried out by the Information Commissioner's Office (ICO).

Key Definitions
Personal Data: Any information relating to an identified or identifiable living individual, including names, email addresses, staff ID numbers, bank details, or IP addresses.
Special Category Data: More sensitive personal data requiring extra protection — such as health records, ethnic origin, trade union membership, biometrics, or religious beliefs.
Data Controller: The organisation or person that determines the purposes and means of processing personal data.
Personal Data Breach: A breach of security leading to the accidental or unlawful destruction, loss, alteration, unauthorised disclosure of, or access to personal data.

The Seven UK GDPR Principles
1. Lawfulness, fairness, and transparency — process data legally and tell individuals clearly how it is used.
2. Purpose limitation — collect personal data only for specified, explicit, and legitimate purposes.
3. Data minimisation — gather only what is adequate, relevant, and strictly necessary.
4. Accuracy — keep personal records accurate and up to date, correcting errors promptly.
5. Storage limitation — do not retain personal data longer than genuinely necessary.
6. Integrity and confidentiality (security) — protect data with strong technical and organisational security.
7. Accountability — the controller must take responsibility and be able to demonstrate compliance.

Important Notes
Important: Reportable personal data breaches posing a risk to individuals' rights and freedoms must be reported to the ICO without undue delay, and where feasible within 72 hours of becoming aware of the breach.

Examples
Example (Email Mistake): Using 'CC' instead of 'BCC' when sending a group email to 120 service users exposes everyone's personal email address — constituting a personal data breach via unauthorised disclosure.
Example (Data Minimisation): Collecting a customer's passport number purely to subscribe them to a free weekly newsletter breaches the data minimisation principle.

Summary
UK GDPR and the Data Protection Act 2018 safeguard living individuals' personal information across seven core principles. Simple administrative habits — using BCC, locking screens, verifying accuracy, and escalating breaches swiftly within the 72-hour ICO window — keep data secure and compliant.`,
    sectionsJson: [
      {
        id: "gd-intro",
        type: "introduction",
        title: "UK GDPR & Data Protection Principles",
        subtitle: "Unit 203 · LO3 · AC 3.1",
        presentationStyle: "hero-card",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "Every UK organisation handling customer emails, employee payroll, learner files, or CCTV footage must comply with UK GDPR and the Data Protection Act 2018.",
        estimatedMinutes: 1,
        data: {
          overview:
            "Every UK organisation handling customer emails, employee payroll, learner files, or CCTV footage must comply with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.",
          learningOutcome:
            "LO3: Understand how to handle personal data lawfully and securely in an administrative environment",
          assessmentCriterion:
            "AC 3.1: Outline the seven UK GDPR principles and explain the 72-hour data breach reporting rule to the ICO",
          objectives: [
            "Differentiate personal data from special category data",
            "Recall all seven UK GDPR principles accurately",
            "Identify common email & storage breaches and the 72-hour ICO deadline",
          ],
          keyParagraphs: [
            "Independent regulation and enforcement in the United Kingdom are carried out by the Information Commissioner's Office (ICO).",
          ],
        },
      },
      {
        id: "gd-defs",
        type: "definition",
        title: "Key Data Protection Terms",
        subtitle: "Flip cards preserving your tutor's definitions",
        presentationStyle: "flip-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource: "Personal Data... Special Category Data... Data Controller... Personal Data Breach...",
        estimatedMinutes: 2,
        data: {
          intro: "Tap each card to check the exact meaning.",
          items: [
            {
              id: "gd-d1",
              term: "Personal Data",
              context: "Scope",
              definition:
                "Any information relating to an identified or identifiable living individual, including names, email addresses, staff ID numbers, bank details, or IP addresses.",
            },
            {
              id: "gd-d2",
              term: "Special Category Data",
              context: "Extra Safeguards",
              definition:
                "More sensitive personal data requiring extra protection — such as health records, ethnic origin, trade union membership, biometrics, or religious beliefs.",
            },
            {
              id: "gd-d3",
              term: "Data Controller",
              context: "Accountability",
              definition:
                "The organisation or person that determines the purposes and means of processing personal data.",
            },
            {
              id: "gd-d4",
              term: "Personal Data Breach",
              context: "Security Incident",
              definition:
                "A breach of security leading to the accidental or unlawful destruction, loss, alteration, unauthorised disclosure of, or access to personal data.",
            },
          ],
        },
      },
      {
        id: "gd-principles",
        type: "key-concepts",
        title: "The Seven UK GDPR Principles",
        subtitle: "Step through all seven statutory principles",
        presentationStyle: "step-by-step",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource: "1. Lawfulness... 2. Purpose limitation... 7. Accountability...",
        estimatedMinutes: 3,
        data: {
          concepts: [
            {
              id: "gd-p1",
              heading: "Lawfulness, fairness & transparency",
              badge: "Principle 1",
              body: "Process data legally and tell individuals clearly how it is used.",
            },
            {
              id: "gd-p2",
              heading: "Purpose limitation",
              badge: "Principle 2",
              body: "Collect personal data only for specified, explicit, and legitimate purposes.",
            },
            {
              id: "gd-p3",
              heading: "Data minimisation",
              badge: "Principle 3",
              body: "Gather only what is adequate, relevant, and strictly necessary.",
            },
            {
              id: "gd-p4",
              heading: "Accuracy",
              badge: "Principle 4",
              body: "Keep personal records accurate and up to date, correcting errors promptly.",
            },
            {
              id: "gd-p5",
              heading: "Storage limitation",
              badge: "Principle 5",
              body: "Do not retain personal data longer than genuinely necessary.",
            },
            {
              id: "gd-p6",
              heading: "Integrity & confidentiality (security)",
              badge: "Principle 6",
              body: "Protect data with strong technical and organisational security.",
            },
            {
              id: "gd-p7",
              heading: "Accountability",
              badge: "Principle 7",
              body: "The controller must take responsibility and be able to demonstrate compliance.",
            },
          ],
        },
      },
      {
        id: "gd-reveal",
        type: "activity",
        title: "Activity: Think & Reveal Breach Scenarios",
        subtitle: "Test your judgement before revealing the model explanation",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 2,
        data: {
          subtype: "reveal-cards",
          instructions:
            "Pause and decide which UK GDPR rule applies to each situation, then click to reveal the verified answer.",
          revealCards: {
            cards: [
              {
                id: "gd-r1",
                prompt:
                  "An administrator uses 'CC' instead of 'BCC' when emailing 120 service users. Is this a data breach?",
                hint: "Think about unauthorised disclosure of email addresses.",
                answer:
                  "Yes — exposing 120 living individuals' personal email addresses to one another constitutes a personal data breach via unauthorised disclosure.",
              },
              {
                id: "gd-r2",
                prompt:
                  "A signup form asks for a customer's passport number purely to receive a free weekly newsletter. Which principle is breached?",
                hint: "Principle 3 concerns collecting only what is needed.",
                answer:
                  "Data minimisation — a passport number is excessive and unnecessary for sending a newsletter.",
              },
              {
                id: "gd-r3",
                prompt:
                  "How quickly must a reportable personal data breach be reported to the ICO?",
                hint: "Count in hours from becoming aware.",
                answer:
                  "Without undue delay, and where feasible within 72 hours of becoming aware of the breach.",
              },
            ],
          },
        },
      },
      {
        id: "gd-kc",
        type: "knowledge-check",
        title: "Quick Knowledge Check",
        subtitle: "Verify the statutory ICO reporting window",
        presentationStyle: "interactive-deck",
        isAiGenerated: true,
        fidelityTag: "ai-activity",
        estimatedMinutes: 1,
        data: {
          instructions: "Select the exact reporting rule under UK GDPR.",
          question: {
            id: "gd-kc-q",
            prompt:
              "Which type of data is classed as 'Special Category Data' requiring extra safeguards under UK GDPR?",
            difficulty: "core",
            explanation:
              "Employee health records, ethnicity, biometrics, trade union membership, and religious beliefs are Special Category Data requiring heightened protection.",
            options: [
              { id: "gd-ko1", text: "A public office reception telephone number", isCorrect: false, whyIncorrect: "A generic corporate switchboard number is not sensitive personal data about a living person." },
              { id: "gd-ko2", text: "An employee's medical and sickness absence record", isCorrect: true },
              { id: "gd-ko3", text: "An organisation's annual office stationery order", isCorrect: false, whyIncorrect: "Commercial stationery orders do not identify living individuals." },
            ],
          },
        },
      },
      {
        id: "gd-summary",
        type: "summary",
        title: "Summary & Readiness",
        subtitle: "Unit 203 · LO3 · AC 3.1 Complete",
        presentationStyle: "highlight-cards",
        isAiGenerated: false,
        fidelityTag: "preserved",
        verbatimSource:
          "UK GDPR and the Data Protection Act 2018 safeguard living individuals' personal information across seven core principles.",
        estimatedMinutes: 1,
        data: {
          recapIntro:
            "UK GDPR and the Data Protection Act 2018 safeguard living individuals' personal information across seven core principles. Simple administrative habits — using BCC, locking screens, verifying accuracy, and escalating breaches swiftly within the 72-hour ICO window — keep data secure and compliant.",
          keyTakeaways: [
            "Regulated by the Information Commissioner's Office (ICO) under UK GDPR & DPA 2018.",
            "Special category data (e.g. health, ethnicity, biometrics) requires extra protection.",
            "Reportable breaches must be notified to the ICO within 72 hours where feasible.",
          ],
          criterionChecklist: [
            "I can outline all seven UK GDPR principles",
            "I can explain when and how quickly a breach is reported to the ICO",
          ],
          closingNote: "Try pasting your own Microsoft Word lecture notes via the Create Lesson studio!",
        },
      },
    ],
    aiMetadata: {
      provider: "qualcraft-deterministic-nlp",
      modelLabel: "QualCraft Fidelity Engine v2.4 (Strict Verbatim)",
      generatedAt: "2026-03-22T14:00:00.000Z",
      wordCount: 332,
      totalSentences: 16,
      preservedSentences: 16,
      sectionCount: 6,
      activityCount: 2,
      strictVerbatimMode: true,
      futureFeatures: defaultFutureFeatures,
    },
  },
];
