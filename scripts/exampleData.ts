import type { AiItem, AiQuestion, AiResponse } from '../shared/types';

export interface ExampleSource {
  id: string;
  label: string;
  description: string;
  text: string;
  ai: AiResponse;
}

type Fields = Omit<AiItem, 'id'>;
const make = (id: string, f: Fields): AiItem => ({ id, ...f });
const q = (
  id: string,
  priority: AiQuestion['priority'],
  itemId: string | undefined,
  question: string,
  why: string,
): AiQuestion =>
  itemId ? { id, itemId, priority, question, why } : { id, priority, question, why };
const SAID = 'The client wrote this directly.';

const bakeryText =
  'Hi! We run a little bakery called Crumb & Co and we need a website, something modern, nothing too complicated, just something nice and clean that shows our cakes. ' +
  "We'd like people to be able to order online somehow, maybe some kind of form. " +
  'We want it done soon, ideally before the spring opening of our second shop. ' +
  "Our budget is affordable, we can't spend a fortune. Can you also make it user-friendly? Thanks!";

const bakery: ExampleSource = {
  id: 'bakery-website',
  label: 'Vague bakery website',
  description: 'A friendly but vague message. Most points come back as unclear.',
  text: bakeryText,
  ai: {
    title: { text: 'Crumb & Co bakery website', quote: 'a little bakery called Crumb & Co' },
    items: [
      make('i1', {
        category: 'deliverables',
        status: 'confirmed',
        text: 'a website for their bakery',
        quotes: ['we need a website'],
        reason: SAID,
      }),
      make('i2', {
        category: 'features',
        status: 'confirmed',
        text: 'a place to show their cakes',
        quotes: ['shows our cakes'],
        reason: SAID,
      }),
      make('i3', {
        category: 'constraints',
        status: 'unclear',
        text: 'a modern, clean, uncomplicated look',
        quotes: ['something modern, nothing too complicated, just something nice and clean'],
        reason: '"Modern" means different things to different people.',
        vagueTerm: 'modern',
      }),
      make('i4', {
        category: 'features',
        status: 'unclear',
        text: 'some way to order online',
        quotes: ['order online somehow, maybe some kind of form'],
        reason: 'They are not sure what the ordering should be.',
        vagueTerm: 'somehow',
      }),
      make('i5', {
        category: 'dates',
        status: 'unclear',
        text: 'done soon, before the spring opening of the second shop',
        quotes: ['done soon, ideally before the spring opening of our second shop'],
        reason: '"Soon" does not give a real date.',
        vagueTerm: 'soon',
      }),
      make('i6', {
        category: 'constraints',
        status: 'unclear',
        text: 'an affordable budget',
        quotes: ['Our budget is affordable'],
        reason: '"Affordable" does not say what the budget is.',
        vagueTerm: 'affordable',
      }),
      make('i7', {
        category: 'constraints',
        status: 'unclear',
        text: 'a user-friendly site',
        quotes: ['make it user-friendly'],
        reason: '"User-friendly" is a goal, not a requirement.',
        vagueTerm: 'user-friendly',
      }),
      make('m1', {
        category: 'open_decisions',
        status: 'missing',
        text: 'Budget amount not stated',
        quotes: [],
        reason: "The request doesn't give a figure.",
      }),
      make('m2', {
        category: 'responsibilities',
        status: 'missing',
        text: 'Who provides the cake photos and descriptions not stated',
        quotes: [],
        reason: "The request doesn't say who supplies content.",
      }),
      make('m3', {
        category: 'open_decisions',
        status: 'missing',
        text: 'How online orders are paid not stated',
        quotes: [],
        reason: "The request doesn't mention payment.",
      }),
      make('m4', {
        category: 'open_decisions',
        status: 'missing',
        text: 'Hosting and domain not stated',
        quotes: [],
        reason: "The request doesn't mention hosting.",
      }),
    ],
    questions: [
      q(
        'q1',
        'high',
        'm1',
        'What budget do you have in mind for the website?',
        'The budget decides what can be built.',
      ),
      q(
        'q2',
        'high',
        'i5',
        'What is the date of the second shop opening, and when do you need the website live?',
        '"Soon" does not give a real date.',
      ),
      q(
        'q3',
        'high',
        'i4',
        'Should customers just send an order request, or pay online too?',
        '"Some kind of form" can mean very different amounts of work.',
      ),
      q(
        'q4',
        'medium',
        'i3',
        'Can you share one or two websites whose style you like?',
        'Examples make "modern" and "clean" concrete.',
      ),
      q(
        'q5',
        'medium',
        'm2',
        'Who will provide the cake photos and descriptions?',
        'Content is often the slowest part to arrive.',
      ),
      q(
        'q6',
        'medium',
        'm4',
        'Do you already have a domain name and hosting?',
        'Hosting affects cost and setup time.',
      ),
    ],
  },
};

const clinicText =
  "Hello, I'm the practice manager at Northside Family Clinic. We need a patient booking app for our three-doctor clinic. " +
  'Patients must be able to book, move and cancel appointments from their phone, and see only the doctors accepting new patients. ' +
  'Appointments are 15 minutes for check-ups and 30 minutes for first visits. ' +
  'The app must send an SMS reminder 24 hours before each appointment and an email confirmation straight after booking. ' +
  "Reception staff need an admin screen that shows the day's schedule and lets them block out time for lunch or holidays. " +
  'Patients log in with their email and a password, and must be able to reset it by email. ' +
  'The app has to work on iPhone and Android, and the admin screen on a desktop browser. ' +
  'All patient data must stay in Canada, and we must follow PHIPA. Our budget is $18,000 CAD, fixed. ' +
  'We need the first version live by 1 September, with a trial at the Elm Street location starting 15 August. ' +
  'We will provide the clinic logo, the doctor profiles and photos, and the reminder wording. ' +
  'Dr. Patel will sign off on each milestone. We already have an Outlook calendar but are open to replacing it.';

const clinic: ExampleSource = {
  id: 'clinic-booking',
  label: 'Detailed clinic booking app',
  description: 'A well-written brief. Most points are confirmed with exact quotes.',
  text: clinicText,
  ai: {
    title: {
      text: 'Patient booking app for Northside Family Clinic',
      quote: 'a patient booking app for our three-doctor clinic',
    },
    items: [
      make('i1', {
        category: 'deliverables',
        status: 'confirmed',
        text: 'a patient booking app for a three-doctor clinic',
        quotes: ['We need a patient booking app for our three-doctor clinic'],
        reason: SAID,
      }),
      make('i2', {
        category: 'deliverables',
        status: 'confirmed',
        text: 'an admin screen for reception staff',
        quotes: ["Reception staff need an admin screen that shows the day's schedule"],
        reason: SAID,
      }),
      make('i3', {
        category: 'features',
        status: 'confirmed',
        text: 'booking, moving and cancelling appointments from a phone',
        quotes: ['Patients must be able to book, move and cancel appointments from their phone'],
        reason: SAID,
      }),
      make('i4', {
        category: 'features',
        status: 'confirmed',
        text: 'only doctors accepting new patients shown',
        quotes: ['see only the doctors accepting new patients'],
        reason: SAID,
      }),
      make('i5', {
        category: 'features',
        status: 'confirmed',
        text: '15-minute check-ups and 30-minute first visits',
        quotes: ['Appointments are 15 minutes for check-ups and 30 minutes for first visits'],
        reason: SAID,
      }),
      make('i6', {
        category: 'features',
        status: 'confirmed',
        text: 'an SMS reminder 24 hours before each appointment',
        quotes: ['send an SMS reminder 24 hours before each appointment'],
        reason: SAID,
      }),
      make('i7', {
        category: 'features',
        status: 'confirmed',
        text: 'an email confirmation straight after booking',
        quotes: ['an email confirmation straight after booking'],
        reason: SAID,
      }),
      make('i8', {
        category: 'features',
        status: 'confirmed',
        text: 'blocking out time for lunch or holidays',
        quotes: ['lets them block out time for lunch or holidays'],
        reason: SAID,
      }),
      make('i9', {
        category: 'features',
        status: 'confirmed',
        text: 'login by email and password, with reset by email',
        quotes: [
          'Patients log in with their email and a password, and must be able to reset it by email',
        ],
        reason: SAID,
      }),
      make('i10', {
        category: 'constraints',
        status: 'confirmed',
        text: 'works on iPhone and Android, with the admin screen in a desktop browser',
        quotes: [
          'The app has to work on iPhone and Android, and the admin screen on a desktop browser',
        ],
        reason: SAID,
      }),
      make('i11', {
        category: 'constraints',
        status: 'confirmed',
        text: 'all patient data stays in Canada',
        quotes: ['All patient data must stay in Canada'],
        reason: SAID,
      }),
      make('i12', {
        category: 'constraints',
        status: 'confirmed',
        text: 'must follow PHIPA',
        quotes: ['we must follow PHIPA'],
        reason: SAID,
      }),
      make('i13', {
        category: 'constraints',
        status: 'confirmed',
        text: 'a fixed budget of $18,000 CAD',
        quotes: ['Our budget is $18,000 CAD, fixed'],
        reason: SAID,
      }),
      make('i14', {
        category: 'dates',
        status: 'confirmed',
        text: 'first version live by 1 September',
        quotes: ['the first version live by 1 September'],
        reason: SAID,
      }),
      make('i15', {
        category: 'dates',
        status: 'confirmed',
        text: 'a trial at the Elm Street location starting 15 August',
        quotes: ['a trial at the Elm Street location starting 15 August'],
        reason: SAID,
      }),
      make('i16', {
        category: 'responsibilities',
        status: 'confirmed',
        text: 'the clinic provides the logo, doctor profiles and photos, and reminder wording',
        quotes: [
          'We will provide the clinic logo, the doctor profiles and photos, and the reminder wording',
        ],
        reason: SAID,
      }),
      make('i17', {
        category: 'responsibilities',
        status: 'confirmed',
        text: 'Dr. Patel signs off each milestone',
        quotes: ['Dr. Patel will sign off on each milestone'],
        reason: SAID,
      }),
      make('i18', {
        category: 'open_decisions',
        status: 'unclear',
        text: 'the existing Outlook calendar may be replaced',
        quotes: ['We already have an Outlook calendar but are open to replacing it'],
        reason: 'It is not clear whether the app must connect to Outlook or replace it.',
      }),
      make('m1', {
        category: 'open_decisions',
        status: 'missing',
        text: 'Hosting not stated',
        quotes: [],
        reason: "The request doesn't mention hosting.",
      }),
      make('m2', {
        category: 'open_decisions',
        status: 'missing',
        text: 'Languages the app must support not stated',
        quotes: [],
        reason: "The request doesn't mention languages.",
      }),
    ],
    questions: [
      q(
        'q1',
        'high',
        'i18',
        'Must the app stay in sync with your Outlook calendar, or will it replace it?',
        'This changes the amount of work a lot.',
      ),
      q(
        'q2',
        'medium',
        'm1',
        'Do you already have hosting in Canada, or should that be arranged too?',
        'Patient data must stay in Canada.',
      ),
      q(
        'q3',
        'medium',
        'i6',
        'Can patients choose email instead of SMS for reminders?',
        'It affects how reminders are built.',
      ),
      q(
        'q4',
        'medium',
        undefined,
        'Is there a cut-off time for cancelling or moving an appointment?',
        'It decides what the app must allow.',
      ),
      q(
        'q5',
        'low',
        'm2',
        'Does the app need to work in more than one language?',
        'Extra languages add work to every screen.',
      ),
      q(
        'q6',
        'low',
        undefined,
        'Should one account be able to book for family members?',
        'It changes how patient accounts work.',
      ),
    ],
  },
};

const eventText =
  "Hi, we're organising the Harbour Food Festival and need a site to sell tickets and show the programme. " +
  "Budget around $2,000 to start with, but the board just told me we can't go over $1,500 in total. " +
  'The festival is on 14 June, though it might move to 21 June if the venue falls through. ' +
  'We need a ticket page, a schedule page and a map of the stalls. It has to look exciting and be live quickly. ' +
  "Mia from our team will write all the text. We haven't decided yet whether tickets are free or paid. " +
  'Please also add a newsletter signup, our last site was far too slow and we lost visitors. Let me know what you need from us.';

const event: ExampleSource = {
  id: 'event-site',
  label: 'Contradictory event site',
  description: 'The message gives two budgets and two dates. Both are kept side by side.',
  text: eventText,
  ai: {
    title: { text: 'Harbour Food Festival website', quote: 'the Harbour Food Festival' },
    items: [
      make('i1', {
        category: 'deliverables',
        status: 'confirmed',
        text: 'a site to sell tickets and show the programme',
        quotes: ['need a site to sell tickets and show the programme'],
        reason: SAID,
      }),
      make('i2', {
        category: 'features',
        status: 'confirmed',
        text: 'a ticket page',
        quotes: ['a ticket page'],
        reason: SAID,
      }),
      make('i3', {
        category: 'features',
        status: 'confirmed',
        text: 'a schedule page',
        quotes: ['a schedule page'],
        reason: SAID,
      }),
      make('i4', {
        category: 'features',
        status: 'confirmed',
        text: 'a map of the stalls',
        quotes: ['a map of the stalls'],
        reason: SAID,
      }),
      make('i5', {
        category: 'features',
        status: 'confirmed',
        text: 'a newsletter signup',
        quotes: ['add a newsletter signup'],
        reason: SAID,
      }),
      make('i6', {
        category: 'constraints',
        status: 'unclear',
        text: 'the budget is given as both $2,000 and $1,500',
        quotes: ['Budget around $2,000 to start with', "we can't go over $1,500 in total"],
        reason: 'Two different budget figures. The later one says $1,500 is the limit.',
        vagueTerm: 'around',
      }),
      make('i7', {
        category: 'dates',
        status: 'unclear',
        text: 'the festival is on 14 June, or possibly 21 June',
        quotes: [
          'The festival is on 14 June',
          'it might move to 21 June if the venue falls through',
        ],
        reason: 'Two dates are given and the second depends on the venue.',
      }),
      make('i8', {
        category: 'constraints',
        status: 'unclear',
        text: 'look exciting and be live quickly',
        quotes: ['look exciting and be live quickly'],
        reason: '"Exciting" and "quickly" are not specific enough to build from.',
        vagueTerm: 'quickly',
      }),
      make('i9', {
        category: 'constraints',
        status: 'unclear',
        text: 'the last site was far too slow',
        quotes: ['our last site was far too slow and we lost visitors'],
        reason: 'They do not say how fast the new site must be.',
      }),
      make('i10', {
        category: 'responsibilities',
        status: 'confirmed',
        text: 'Mia writes all the text',
        quotes: ['Mia from our team will write all the text'],
        reason: SAID,
      }),
      make('i11', {
        category: 'open_decisions',
        status: 'unclear',
        text: 'tickets may be free or paid',
        quotes: ["We haven't decided yet whether tickets are free or paid"],
        reason: 'The client has not decided yet.',
      }),
      make('m1', {
        category: 'responsibilities',
        status: 'missing',
        text: 'Who provides photos and the list of stalls not stated',
        quotes: [],
        reason: "The request doesn't say who supplies these.",
      }),
      make('m2', {
        category: 'open_decisions',
        status: 'missing',
        text: 'Hosting and domain not stated',
        quotes: [],
        reason: "The request doesn't mention hosting.",
      }),
    ],
    questions: [
      q(
        'q1',
        'high',
        'i6',
        'Which budget is correct: $2,000 or the $1,500 limit from the board?',
        'The two figures conflict.',
      ),
      q(
        'q2',
        'high',
        'i7',
        'Is the festival on 14 June or 21 June, and when will the venue be confirmed?',
        'The two dates conflict.',
      ),
      q(
        'q3',
        'high',
        'i11',
        'Will tickets be free or paid?',
        'Paid tickets need payment handling.',
      ),
      q(
        'q4',
        'medium',
        'i8',
        'By what date do you need the site live?',
        '"Quickly" does not give a real date.',
      ),
      q(
        'q5',
        'medium',
        'i9',
        'How fast should the site load, or is there a site you want it to match?',
        'The old site was too slow, but the target is unclear.',
      ),
      q(
        'q6',
        'medium',
        'm1',
        'Who will send the stall list and photos?',
        'These are needed for the map and programme.',
      ),
      q(
        'q7',
        'low',
        'm2',
        'Do you already have a domain name and hosting?',
        'Hosting affects cost and setup time.',
      ),
    ],
  },
};

export const EXAMPLE_SOURCES: ExampleSource[] = [bakery, clinic, event];
