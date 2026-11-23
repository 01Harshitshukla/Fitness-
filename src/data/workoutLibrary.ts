import type { WorkoutTemplate } from '../types/fitness';

export const WORKOUT_LIBRARY: WorkoutTemplate[] = [
  {
    id: 'full-body-foundation',
    title: 'Foundational Full-Body Strength',
    category: 'Full Body',
    visualMotif: 'fullbody',
    difficulty: 'beginner',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: 40,
    focusSummary: 'Balanced compound movement patterns covering squat, hinge, push, pull, and core bracing.',
    source: 'library',
    exercises: [
      {
        id: 'goblet-squat',
        name: 'Goblet Squat',
        visualMotif: 'lower',
        primaryMuscles: ['Quadriceps', 'Glutes'],
        secondaryMuscles: ['Core', 'Upper Back', 'Adductors'],
        equipment: ['Dumbbells', 'Kettlebell'],
        sets: 3,
        reps: '8–10',
        restSeconds: 90,
        techniqueSteps: [
          'Hold a dumbbell or kettlebell tight against the sternum with elbows tucked down.',
          'Set feet slightly wider than shoulder width with toes turned out 10–20 degrees.',
          'Inhale to brace the torso, sit hips down between the knees, and keep heels flat.',
          'Drive evenly through mid-foot to stand tall without locking the knees aggressively.',
        ],
        commonMistakes: [
          {
            mistake: 'Heels lifting at the bottom of the squat',
            fix: 'Widen stance slightly or elevate heels on small weight plates while building ankle mobility.',
          },
          {
            mistake: 'Knees collapsing inward on the ascent',
            fix: 'Actively track knees in line with the second and third toes throughout the rep.',
          },
        ],
        safetyInstructions:
          'Maintain a neutral spine and stop depth just before the lower back rounds. Start light to master rhythm and balance.',
        alternatives: [
          { name: 'Bodyweight Box Squat', reason: 'Beginner-friendly depth control with zero equipment.' },
          { name: 'Tempo Bodyweight Squat (3-1-1)', reason: 'Builds leg strength without external load.' },
        ],
      },
      {
        id: 'incline-push-up',
        name: 'Controlled Push-Up',
        visualMotif: 'upper',
        primaryMuscles: ['Pectoralis Major', 'Anterior Deltoids', 'Triceps'],
        secondaryMuscles: ['Serratus Anterior', 'Core'],
        equipment: ['Bodyweight Only'],
        sets: 3,
        reps: '8–12',
        restSeconds: 75,
        techniqueSteps: [
          'Place hands slightly wider than shoulder width with fingers spread for stability.',
          'Squeeze glutes and brace abs so head, ribcage, and heels form a straight line.',
          'Lower chest with control keeping elbows angled roughly 35–45 degrees from the torso.',
          'Press evenly through palms until elbows extend without shrugging shoulders.',
        ],
        commonMistakes: [
          {
            mistake: 'Hips sagging toward the floor',
            fix: 'Tighten glutes and tuck pelvis slightly before descending; use an elevated surface if needed.',
          },
          {
            mistake: 'Elbows flaring directly out at 90 degrees',
            fix: 'Rotate hands gently outward into the floor to keep shoulders stacked and safe.',
          },
        ],
        safetyInstructions:
          'Avoid wrist pain by using push-up handles or dumbbells as grips. Scale elevation so every repetition keeps clean alignment.',
        alternatives: [
          { name: 'Hands-Elevated Incline Push-Up', reason: 'Reduces load while preserving full-body core bracing.' },
          { name: 'Dumbbell Floor Press', reason: 'Joint-friendly option for sensitive wrists or shoulders.' },
        ],
      },
      {
        id: 'romanian-deadlift',
        name: 'Dumbbell Romanian Deadlift',
        visualMotif: 'barbell',
        primaryMuscles: ['Hamstrings', 'Glutes'],
        secondaryMuscles: ['Erector Spinae', 'Lats', 'Forearms'],
        equipment: ['Dumbbells', 'Barbell & Plates'],
        sets: 3,
        reps: '8–10',
        restSeconds: 90,
        techniqueSteps: [
          'Stand tall with dumbbells resting in front of thighs and shoulders lightly pulled back.',
          'Unlock knees softly (about 10–15 degrees) and keep that angle fixed.',
          'Push hips straight backward while shaving weights closely down the legs until a clear hamstring stretch is felt.',
          'Drive hips forward smoothly by squeezing glutes rather than leaning back at the top.',
        ],
        commonMistakes: [
          {
            mistake: 'Rounding the lower back to reach closer to the floor',
            fix: 'Stop descending as soon as the hips stop moving backward—mid-shin is often ideal.',
          },
          {
            mistake: 'Letting weights drift forward away from the legs',
            fix: 'Engage lats as if squeezing oranges under the armpits to keep load close to the shins.',
          },
        ],
        safetyInstructions:
          'Never yank weight off the floor with a rounded spine. Keep breathing braced through the hinge and reduce weight if lower-back fatigue exceeds hamstring engagement.',
        alternatives: [
          { name: 'Glute Bridge March', reason: 'Posterior-chain strength with zero spinal loading.' },
          { name: 'Resistance Band Good Morning', reason: 'Teaches clean hip hinge mechanics safely at home.' },
        ],
      },
      {
        id: 'single-arm-row',
        name: 'Supported Single-Arm Dumbbell Row',
        visualMotif: 'upper',
        primaryMuscles: ['Latissimus Dorsi', 'Rhomboids', 'Mid Traps'],
        secondaryMuscles: ['Rear Deltoids', 'Biceps', 'Core'],
        equipment: ['Dumbbells', 'Bench'],
        sets: 3,
        reps: '10 / side',
        restSeconds: 60,
        techniqueSteps: [
          'Support one hand on a sturdy bench or chair with feet staggered and spine neutral.',
          'Let the working arm hang straight down with shoulder blade gently protracted.',
          'Pull the elbow back toward the hip pocket rather than straight up to the shoulder.',
          'Pause briefly at the top and lower the weight under a two-second count.',
        ],
        commonMistakes: [
          {
            mistake: 'Twisting the torso to heave heavier weight',
            fix: 'Lower the load and keep chest square to the floor throughout each rep.',
          },
          {
            mistake: 'Shrugging the shoulder toward the ear',
            fix: 'Initiate every rep by drawing the shoulder blade slightly down and back.',
          },
        ],
        safetyInstructions:
          'Keep your neck aligned with your torso rather than craning upward toward a mirror.',
        alternatives: [
          { name: 'Seated Resistance Band Row', reason: 'Equipment-light option for home training.' },
          { name: 'Inverted Bodyweight Table/Ring Row', reason: 'Scalable horizontal pulling with bodyweight.' },
        ],
      },
    ],
  },
  {
    id: 'upper-body-strength',
    title: 'Upper Body Strength & Control',
    category: 'Upper Body',
    visualMotif: 'upper',
    difficulty: 'intermediate',
    locationTags: ['gym', 'hybrid', 'home'],
    estimatedMinutes: 45,
    focusSummary: 'Balanced horizontal and vertical pressing and pulling for shoulder resilience and upper-body strength.',
    source: 'library',
    exercises: [
      {
        id: 'pull-up-controlled',
        name: 'Controlled Pull-Up',
        visualMotif: 'upper',
        primaryMuscles: ['Latissimus Dorsi', 'Teres Major'],
        secondaryMuscles: ['Biceps', 'Brachialis', 'Lower Traps', 'Core'],
        equipment: ['Pull-Up Bar'],
        sets: 4,
        reps: '5–8',
        restSeconds: 120,
        techniqueSteps: [
          'Grip the bar slightly wider than shoulder width with thumbs wrapped around the bar.',
          'Start from a controlled dead hang, depress shoulder blades, and brace ribs down.',
          'Pull elbows smoothly toward your ribs until chin clears the bar without kipping.',
          'Lower slowly over 2–3 seconds back to full extension.',
        ],
        commonMistakes: [
          {
            mistake: 'Craning the chin upward to cut range of motion short',
            fix: 'Aim to bring the upper chest toward the bar while keeping neck neutral.',
          },
          {
            mistake: 'Dropping rapidly out of the top position',
            fix: 'Control the lowering phase to build tendon resilience and back strength.',
          },
        ],
        safetyInstructions:
          'Warm up shoulders with scapular hangs first. Stop a set if elbow tendon discomfort arises and switch to neutral grip or band assistance.',
        alternatives: [
          { name: 'Band-Assisted Pull-Up', reason: 'Preserves vertical pulling pattern at manageable resistance.' },
          { name: 'Eccentric-Only Negative Pull-Up (4s lower)', reason: 'Builds pull-up strength progressively for beginners.' },
        ],
      },
      {
        id: 'overhead-db-press',
        name: 'Half-Kneeling Dumbbell Overhead Press',
        visualMotif: 'upper',
        primaryMuscles: ['Anterior & Lateral Deltoids', 'Triceps'],
        secondaryMuscles: ['Upper Chest', 'Serratus Anterior', 'Core'],
        equipment: ['Dumbbells'],
        sets: 3,
        reps: '8–10 / side',
        restSeconds: 90,
        techniqueSteps: [
          'Take a half-kneeling stance with back glute squeezed and ribcage stacked over pelvis.',
          'Hold the dumbbell in the same-side hand as the back knee, elbow angled 30 degrees forward.',
          'Press smoothly overhead until bicep sits near the ear without arching the lower back.',
          'Lower with control back to shoulder height.',
        ],
        commonMistakes: [
          {
            mistake: 'Flaring the ribcage and hyperextending the lower back',
            fix: 'Exhale lightly before pressing and keep front ribs pulled down toward the pelvis.',
          },
          {
            mistake: 'Pressing with elbows flared straight out to the side',
            fix: 'Stay in the scapular plane (30 degrees forward) for healthier shoulder mechanics.',
          },
        ],
        safetyInstructions:
          'If overhead range feels pinched, switch to a landmine press or slight incline dumbbell press rather than forcing overhead extension.',
        alternatives: [
          { name: 'Incline Dumbbell Press (30°)', reason: 'Shoulder-friendly pressing angle with lower mobility demand.' },
          { name: 'Resistance Band Overhead Press', reason: 'Light, smooth resistance for home workouts.' },
        ],
      },
      {
        id: 'face-pull',
        name: 'External-Rotation Face Pull',
        visualMotif: 'upper',
        primaryMuscles: ['Rear Deltoids', 'Infraspinatus', 'Mid Traps'],
        secondaryMuscles: ['Rhomboids', 'Teres Minor'],
        equipment: ['Cable Machine', 'Resistance Bands'],
        sets: 3,
        reps: '12–15',
        restSeconds: 60,
        techniqueSteps: [
          'Anchor a rope or band at upper-chest to eye height and step back for light tension.',
          'Pull toward your forehead while separating the handles and rotating thumbs backward.',
          'Hold the end position for one full second with shoulder blades squeezed cleanly.',
          'Return smoothly to the start without letting shoulders round forward.',
        ],
        commonMistakes: [
          {
            mistake: 'Using heavy weight and leaning backward with body momentum',
            fix: 'Reduce resistance so rear delts and rotator cuff control every millimeter.',
          },
          {
            mistake: 'Pulling elbows lower than wrists',
            fix: 'Finish with knuckles pointing behind you and forearms nearly vertical.',
          },
        ],
        safetyInstructions:
          'Treat this as a precision posture and joint-health movement, never a max-load lift.',
        alternatives: [
          { name: 'Prone Floor W-Raise', reason: 'Zero-equipment posterior shoulder and rotator-cuff drill.' },
          { name: 'Band Pull-Apart', reason: 'Quick, effective upper-back stabilizer using a light band.' },
        ],
      },
    ],
  },
  {
    id: 'lower-body-power',
    title: 'Lower Body Strength & Stability',
    category: 'Lower Body',
    visualMotif: 'lower',
    difficulty: 'intermediate',
    locationTags: ['gym', 'home', 'hybrid'],
    estimatedMinutes: 45,
    focusSummary: 'Unilateral and bilateral leg strength paired with hip stability and posterior-chain durability.',
    source: 'library',
    exercises: [
      {
        id: 'split-squat',
        name: 'Rear-Foot-Elevated Split Squat',
        visualMotif: 'lower',
        primaryMuscles: ['Quadriceps', 'Glutes'],
        secondaryMuscles: ['Adductors', 'Calves', 'Core'],
        equipment: ['Dumbbells', 'Bench'],
        sets: 3,
        reps: '8–10 / side',
        restSeconds: 90,
        techniqueSteps: [
          'Rest top of back foot lightly on a low bench or step with front foot planted firmly forward.',
          'Lean torso slightly forward (10–15 degrees) to align ribs over front hip.',
          'Lower the back knee down and slightly back while keeping front heel grounded.',
          'Drive up through the front foot evenly without locking out harshly.',
        ],
        commonMistakes: [
          {
            mistake: 'Standing on a tightrope with feet in one straight line',
            fix: 'Keep feet hip-width apart laterally so balance stays solid.',
          },
          {
            mistake: 'Pushing heavily off the rear foot instead of the front leg',
            fix: 'Keep 80%+ of body weight on the front leg; the rear bench is only for balance.',
          },
        ],
        safetyInstructions:
          'Use a lower elevation (6–12 inches) if you feel hip-flexor pinching on the rear leg. Start bodyweight-only before holding dumbbells.',
        alternatives: [
          { name: 'Stationary Bodyweight Split Squat', reason: 'Both feet on the floor for easier balance and knee control.' },
          { name: 'Step-Up onto Low Box', reason: 'Low-impact unilateral leg builder suitable for all ages.' },
        ],
      },
      {
        id: 'barbell-back-squat',
        name: 'Controlled Barbell Squat',
        visualMotif: 'barbell',
        primaryMuscles: ['Quadriceps', 'Glutes', 'Adductors'],
        secondaryMuscles: ['Erector Spinae', 'Core', 'Calves'],
        equipment: ['Barbell & Plates'],
        sets: 4,
        reps: '5–8',
        restSeconds: 150,
        techniqueSteps: [
          'Set safety arms in the rack slightly below your lowest squat depth.',
          'Rest bar securely across upper traps, brace core 360 degrees, and take two deliberate steps back.',
          'Break smoothly at hips and knees together, descending to a controlled parallel depth.',
          'Drive straight up keeping chest and hips rising at the same rate.',
        ],
        commonMistakes: [
          {
            mistake: 'Hips shooting up faster than the chest out of the bottom',
            fix: 'Reduce load slightly, keep upper back tight into the bar, and drive knees slightly forward.',
          },
          {
            mistake: 'Rushing the unrack and skipping the breath brace',
            fix: 'Pause one second before each rep to inhale cleanly into the torso.',
          },
        ],
        safetyInstructions:
          'Always use rack safety pins when training without a spotter. Prioritize repeatable bar path over maximum load.',
        alternatives: [
          { name: 'Goblet Squat', reason: 'Self-limiting load with an upright torso and no rack required.' },
          { name: 'Double-Dumbbell Front Squat', reason: 'Accessible home-gym compound leg substitute.' },
        ],
      },
      {
        id: 'calf-raise-tempo',
        name: 'Single-Leg Tempo Calf Raise',
        visualMotif: 'lower',
        primaryMuscles: ['Gastrocnemius', 'Soleus'],
        secondaryMuscles: ['Tibialis Posterior', 'Foot Intrinsics'],
        equipment: ['Bodyweight Only', 'Dumbbells'],
        sets: 3,
        reps: '12–15 / side',
        restSeconds: 45,
        techniqueSteps: [
          'Stand with the ball of one foot on a step edge and lightly touch a wall for balance.',
          'Lower the heel slowly into a comfortable stretch for 2 seconds.',
          'Press smoothly up through the big toe mound and hold the peak for 1 full second.',
          'Avoid bouncing through the bottom of the movement.',
        ],
        commonMistakes: [
          {
            mistake: 'Bouncing rapidly using Achilles tendon recoil',
            fix: 'Pause briefly at the bottom stretch so the calf muscles perform the work safely.',
          },
        ],
        safetyInstructions:
          'Keep ankle tracking straight rather than rolling onto the outer edge of the foot.',
        alternatives: [
          { name: 'Two-Leg Flat-Floor Calf Raise', reason: 'Gentle starter progression for ankle stability.' },
        ],
      },
    ],
  },
  {
    id: 'ppl-push-session',
    title: 'Push / Pull / Legs — Precision Push',
    category: 'Push / Pull / Legs',
    visualMotif: 'barbell',
    difficulty: 'intermediate',
    locationTags: ['gym', 'hybrid'],
    estimatedMinutes: 45,
    focusSummary: 'Structured chest, shoulder, and triceps volume built around scapular control and clean progressive overload.',
    source: 'library',
    exercises: [
      {
        id: 'db-bench-press',
        name: 'Flat Dumbbell Press',
        visualMotif: 'barbell',
        primaryMuscles: ['Pectoralis Major', 'Triceps'],
        secondaryMuscles: ['Anterior Deltoids', 'Serratus Anterior'],
        equipment: ['Dumbbells', 'Bench'],
        sets: 4,
        reps: '8–10',
        restSeconds: 105,
        techniqueSteps: [
          'Plant feet flat on the floor and gently retract shoulder blades onto the bench.',
          'Lower dumbbells with elbows roughly 45 degrees from the ribs until weights reach outer chest.',
          'Press upward in a slight inward arc without banging dumbbells together at the top.',
        ],
        commonMistakes: [
          {
            mistake: 'Dropping elbows below shoulder comfort with flared arms',
            fix: 'Tuck elbows gently and keep forearms vertical directly beneath the wrists.',
          },
        ],
        safetyInstructions:
          'Bring knees up to meet the dumbbells as you sit up safely at the end of a set rather than dropping heavy weights sideways.',
        alternatives: [
          { name: 'Dumbbell Floor Press', reason: 'Built-in bottom stop protects sensitive shoulders.' },
          { name: 'Deficit Push-Up', reason: 'Equipment-free pressing challenge with natural scapular motion.' },
        ],
      },
      {
        id: 'lateral-raise-lean',
        name: 'Controlled Dumbbell Lateral Raise',
        visualMotif: 'upper',
        primaryMuscles: ['Lateral Deltoids'],
        secondaryMuscles: ['Supraspinatus', 'Upper Traps'],
        equipment: ['Dumbbells', 'Resistance Bands'],
        sets: 3,
        reps: '12–15',
        restSeconds: 60,
        techniqueSteps: [
          'Stand tall with light dumbbells slightly in front of thighs and elbows softly bent.',
          'Sweep weights outward in a slight forward angle (scapular plane) to shoulder height.',
          'Lower slowly over 2–3 seconds resisting gravity.',
        ],
        commonMistakes: [
          {
            mistake: 'Swinging torso and shrugging traps to lift heavy dumbbells',
            fix: 'Drop the weight by 30% and think of reaching knuckles toward the side walls.',
          },
        ],
        safetyInstructions:
          'Avoid raising arms far above shoulder height with internal rotation ("pouring water"), which can irritate the shoulder joint.',
        alternatives: [
          { name: 'Resistance Band Lateral Raise', reason: 'Gentle tension curve for home setups.' },
        ],
      },
      {
        id: 'overhead-triceps-ext',
        name: 'Cable or Band Overhead Triceps Extension',
        visualMotif: 'upper',
        primaryMuscles: ['Triceps (Long Head)', 'Triceps (Lateral & Medial Heads)'],
        secondaryMuscles: ['Core Stabilizers'],
        equipment: ['Cable Machine', 'Resistance Bands', 'Dumbbells'],
        sets: 3,
        reps: '10–12',
        restSeconds: 60,
        techniqueSteps: [
          'Brace abs in a staggered stance with elbows pointing forward-upward.',
          'Extend elbows smoothly without letting shoulders roll forward.',
          'Control the return until a comfortable stretch is felt behind the upper arm.',
        ],
        commonMistakes: [
          {
            mistake: 'Flaring elbows wide and arching the lower back',
            fix: 'Keep ribs stacked and narrow elbow angle to a pain-free path.',
          },
        ],
        safetyInstructions:
          'Stop immediately if sharp elbow pain occurs; switch to band pressdowns with elbows tucked at your sides.',
        alternatives: [
          { name: 'Band Triceps Pressdown', reason: 'Lower elbow stress while effectively training triceps.' },
        ],
      },
    ],
  },
  {
    id: 'core-anti-rotation',
    title: 'Core & Trunk Stability',
    category: 'Core & Stability',
    visualMotif: 'core',
    difficulty: 'beginner',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: 25,
    focusSummary: 'Anti-extension, anti-rotation, and deep trunk endurance to protect the spine under load and in daily movement.',
    source: 'library',
    exercises: [
      {
        id: 'dead-bug',
        name: 'Tempo Dead Bug',
        visualMotif: 'core',
        primaryMuscles: ['Transverse Abdominis', 'Rectus Abdominis'],
        secondaryMuscles: ['Hip Flexors', 'Obliques'],
        equipment: ['Bodyweight Only', 'Foam Roller & Mat'],
        sets: 3,
        reps: '8 / side',
        restSeconds: 45,
        techniqueSteps: [
          'Lie supine with arms straight above shoulders and knees bent at 90 degrees over hips.',
          'Gently press lower back into the mat with a slow exhale.',
          'Extend opposite arm and leg slowly toward the floor while keeping the lower back glued down.',
          'Return to center with control and switch sides.',
        ],
        commonMistakes: [
          {
            mistake: 'Lower back arching off the floor as the leg lowers',
            fix: 'Shorten the leg reach angle—lower only as far as you can keep your pelvis anchored.',
          },
        ],
        safetyInstructions:
          'Breathe continuously rather than holding your breath; focus on slow, precise coordination.',
        alternatives: [
          { name: 'Heel-Tap Dead Bug (Bent Knee)', reason: 'Reduced lever length for beginners building deep core control.' },
        ],
      },
      {
        id: 'pallof-press',
        name: 'Anti-Rotation Pallof Press',
        visualMotif: 'core',
        primaryMuscles: ['Obliques', 'Transverse Abdominis'],
        secondaryMuscles: ['Glutes', 'Shoulder Stabilizers'],
        equipment: ['Resistance Bands', 'Cable Machine'],
        sets: 3,
        reps: '10 / side',
        restSeconds: 45,
        techniqueSteps: [
          'Stand perpendicular to a chest-height band or cable anchor with knees soft.',
          'Hold handle centered at sternum, brace abs, and press arms straight forward.',
          'Hold extended for 2 full seconds resisting any twist toward the anchor, then draw back.',
        ],
        commonMistakes: [
          {
            mistake: 'Leaning away from the cable instead of bracing upright',
            fix: 'Stand tall with equal weight across both feet and lighten resistance if torso shifts.',
          },
        ],
        safetyInstructions:
          'Keep shoulders relaxed away from ears and maintain steady breathing during the 2-second hold.',
        alternatives: [
          { name: 'Side Plank from Knees or Feet', reason: 'No-equipment lateral core stability option.' },
        ],
      },
      {
        id: 'bird-dog-pause',
        name: 'Paused Bird-Dog',
        visualMotif: 'core',
        primaryMuscles: ['Multifidus', 'Erector Spinae', 'Glutes'],
        secondaryMuscles: ['Core', 'Posterior Shoulders'],
        equipment: ['Bodyweight Only', 'Foam Roller & Mat'],
        sets: 3,
        reps: '8 / side',
        restSeconds: 45,
        techniqueSteps: [
          'Start on hands and knees with wrists under shoulders and knees under hips.',
          'Reach opposite arm forward and leg straight back as if pushing a wall with your heel.',
          'Hold for 2 seconds keeping hips level—imagine balancing a cup of water on your lower back.',
        ],
        commonMistakes: [
          {
            mistake: 'Kicking the back leg high and overarching the lower back',
            fix: 'Reach long through the heel at hip height rather than lifting higher.',
          },
        ],
        safetyInstructions:
          'Place a folded mat under knees for comfort. Move deliberately to cultivate spine stability.',
        alternatives: [
          { name: 'Leg-Only Bird-Dog Slide', reason: 'Ideal entry step when balance feels unstable.' },
        ],
      },
    ],
  },
  {
    id: 'mobility-joint-flow',
    title: 'Full-Joint Mobility & Control',
    category: 'Mobility',
    visualMotif: 'mobility',
    difficulty: 'beginner',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: 20,
    focusSummary: 'Active end-range joint control for thoracic spine, hips, shoulders, and ankles to move freely without stiffness.',
    source: 'library',
    exercises: [
      {
        id: 'worlds-greatest-stretch',
        name: 'Thoracic Lunge Rotation',
        visualMotif: 'mobility',
        primaryMuscles: ['Hip Flexors', 'Thoracic Spine', 'Hamstrings'],
        secondaryMuscles: ['Adductors', 'Glutes', 'Shoulders'],
        equipment: ['Bodyweight Only', 'Foam Roller & Mat'],
        sets: 2,
        reps: '6 / side',
        restSeconds: 30,
        techniqueSteps: [
          'Step into a long low lunge with back knee resting lightly or hovering off the mat.',
          'Place the opposite hand firmly on the floor beside your front foot.',
          'Rotate your chest open toward the front knee, reaching the free arm smoothly to the ceiling.',
          'Exhale at the top, return hand to floor, and gently shift hips back to lengthen the front hamstring.',
        ],
        commonMistakes: [
          {
            mistake: 'Forcing the top arm behind the shoulder while chest stays closed',
            fix: 'Follow your thumb with your eyes and rotate from the mid-back, not the shoulder joint.',
          },
        ],
        safetyInstructions:
          'Move within a comfortable stretch—never push into sharp joint pinching.',
        alternatives: [
          { name: 'Elevated Hands Lunge Rotation (on Bench)', reason: 'Reduces hip mobility demand while opening the upper back.' },
        ],
      },
      {
        id: '90-90-hip-switch',
        name: '90/90 Controlled Hip Switches',
        visualMotif: 'mobility',
        primaryMuscles: ['Hip Internal & External Rotators', 'Glute Medius'],
        secondaryMuscles: ['Adductors', 'Core'],
        equipment: ['Bodyweight Only', 'Foam Roller & Mat'],
        sets: 2,
        reps: '8 switches',
        restSeconds: 30,
        techniqueSteps: [
          'Sit on the floor with front leg bent 90 degrees in front and back leg bent 90 degrees to the side.',
          'Support lightly with fingertips behind you if needed to keep your spine tall.',
          'Lift the trailing knee first, rotate smoothly through center, and lower both knees to the opposite side.',
        ],
        commonMistakes: [
          {
            mistake: 'Slumping the lower back to force knees flat',
            fix: 'Sit on a folded yoga mat or pillow to give hips comfortable clearance.',
          },
        ],
        safetyInstructions:
          'Keep knee joints comfortable; stop and narrow the angle if any medial knee discomfort appears.',
        alternatives: [
          { name: 'Supine Windshield Wiper Hip Rotations', reason: 'Zero-load version for tight hips or sensitive knees.' },
        ],
      },
    ],
  },
  {
    id: 'cardio-aerobic-engine',
    title: 'Aerobic Base & Conditioning',
    category: 'Cardio & Endurance',
    visualMotif: 'endurance',
    difficulty: 'beginner',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: 30,
    focusSummary: 'Sustainable Zone 2 aerobic base paired with crisp low-impact work intervals to raise work capacity without burnout.',
    source: 'library',
    exercises: [
      {
        id: 'zone2-steady-engine',
        name: 'Zone 2 Conversational Engine',
        visualMotif: 'endurance',
        primaryMuscles: ['Cardiovascular System', 'Quadriceps', 'Glutes'],
        secondaryMuscles: ['Calves', 'Upper Back (if rowing)'],
        equipment: ['Cardio Machine / Rower', 'Bodyweight Only'],
        sets: 1,
        reps: '20 min steady',
        restSeconds: 60,
        techniqueSteps: [
          'Choose brisk incline walking, cycling, rowing, or easy jogging.',
          'Settle into a steady pace where you can breathe nasally or speak in full sentences (RPE 5–6/10).',
          'Maintain upright posture and relaxed shoulders throughout.',
        ],
        commonMistakes: [
          {
            mistake: 'Pushing too hard into breathless intervals every session',
            fix: 'Slow down by 10–15% so aerobic efficiency improves while preserving recovery for strength days.',
          },
        ],
        safetyInstructions:
          'Gradually warm up for 3 minutes and cool down for 3 minutes. Hydrate before and after.',
        alternatives: [
          { name: 'Brisk Outdoor Walk or Low-Impact Shadow March', reason: 'Accessible joint-friendly cardio requiring zero equipment.' },
        ],
      },
      {
        id: 'kettlebell-tempo-carry',
        name: 'Loaded Farmer Carry Intervals',
        visualMotif: 'endurance',
        primaryMuscles: ['Grip / Forearms', 'Traps', 'Core'],
        secondaryMuscles: ['Glute Medius', 'Calves', 'Cardiovascular System'],
        equipment: ['Kettlebell', 'Dumbbells'],
        sets: 4,
        reps: '40s walk',
        restSeconds: 50,
        techniqueSteps: [
          'Pick up moderate weights with a braced hinge, stand tall, and pack shoulders slightly down.',
          'Walk with crisp, quiet steps keeping torso upright without swaying side to side.',
          'Set weights down with the same controlled hip hinge when time finishes.',
        ],
        commonMistakes: [
          {
            mistake: 'Leaning sideways or letting shoulders slump forward',
            fix: 'Choose a moderate weight that allows tall, steady posture for the entire 40 seconds.',
          },
        ],
        safetyInstructions:
          'Ensure a clear walking path and avoid dropping weights onto hard surfaces.',
        alternatives: [
          { name: 'Marching In-Place Suitcase Hold', reason: 'Great option in small home rooms.' },
        ],
      },
    ],
  },
  {
    id: 'recovery-parasympathetic-reset',
    title: 'Active Recovery & Down-Regulation',
    category: 'Recovery',
    visualMotif: 'recovery',
    difficulty: 'beginner',
    locationTags: ['home', 'gym', 'hybrid'],
    estimatedMinutes: 18,
    focusSummary: 'Gentle circulation, soft-tissue decompression, and slow breathing designed for high-fatigue or rest days.',
    source: 'library',
    exercises: [
      {
        id: 'thoracic-foam-roll',
        name: 'Upper-Back Foam Roll Extension',
        visualMotif: 'recovery',
        primaryMuscles: ['Thoracic Spine', 'Upper Back'],
        secondaryMuscles: ['Pectorals', 'Lats'],
        equipment: ['Foam Roller & Mat'],
        sets: 2,
        reps: '60s slow',
        restSeconds: 30,
        techniqueSteps: [
          'Place foam roller horizontally across the mid-upper back with knees bent and hips grounded.',
          'Support your head gently with interlaced fingers and keep ribs lightly engaged.',
          'Exhale slowly as you extend slightly over the roller across 3–4 upper-back segments.',
        ],
        commonMistakes: [
          {
            mistake: 'Rolling aggressively directly over the lower lumbar spine',
            fix: 'Stay strictly between the bottom of the shoulder blades and the upper shoulders.',
          },
        ],
        safetyInstructions:
          'Keep pressure gentle (4–5/10 intensity). Never roll directly over bone pain or acute injury sites.',
        alternatives: [
          { name: 'Open-Book Side-Lying Thoracic Rotation', reason: 'No foam roller needed for upper-back relief.' },
        ],
      },
      {
        id: 'box-breathing-reset',
        name: 'Supine 4-2-6 Recovery Breathing',
        visualMotif: 'recovery',
        primaryMuscles: ['Diaphragm', 'Autonomic Nervous System'],
        secondaryMuscles: ['Pelvic Floor', 'Intercostals'],
        equipment: ['Bodyweight Only', 'Foam Roller & Mat'],
        sets: 1,
        reps: '5 min guided',
        restSeconds: 0,
        techniqueSteps: [
          'Lie flat with calves elevated on a chair or bench so lower back fully relaxes.',
          'Inhale quietly through the nose for 4 seconds allowing lower ribs to expand outward.',
          'Pause effortlessly for 2 seconds, then exhale slowly through the mouth or nose for 6 seconds.',
          'Repeat at a calm, unforced rhythm to lower heart rate and tension.',
        ],
        commonMistakes: [
          {
            mistake: 'Forcing deep breaths by lifting the chest and neck',
            fix: 'Keep shoulders heavy against the mat and focus on slow, quiet exhalations.',
          },
        ],
        safetyInstructions:
          'If lightheadedness occurs, return immediately to natural unpaced breathing.',
        alternatives: [
          { name: 'Seated Quiet Nasal Breathing', reason: 'Can be practiced anytime at a desk or before sleep.' },
        ],
      },
    ],
  },
];

export function findWorkoutById(id: string): WorkoutTemplate | undefined {
  return WORKOUT_LIBRARY.find((w) => w.id === id);
}
