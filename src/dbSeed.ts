import { DBCategory, DBRecord } from './types';

export const INITIAL_CATEGORIES: DBCategory[] = [
  {
    id: 'finance',
    name: 'Moliyaviy Ma\'lumotlar',
    icon: 'CreditCard',
    color: 'emerald',
    description: 'Bank kartalari, hisob raqamlari va kripto kalitlar'
  },
  {
    id: 'personal',
    name: 'Shaxsiy Hujjatlar',
    icon: 'User',
    color: 'blue',
    description: 'Passport, ID karta va shaxsiy ma\'lumotlar'
  },
  {
    id: 'credentials',
    name: 'Saytlar & Ilovalar',
    icon: 'KeyRound',
    color: 'amber',
    description: 'Ijtimoiy tarmoqlar va xizmatlar parollari'
  },
  {
    id: 'servers',
    name: 'Serverlar & API',
    icon: 'Terminal',
    color: 'violet',
    description: 'Hosting, SSH kalitlari va API tokenlar'
  },
  {
    id: 'notes',
    name: 'Maxfiy Eslatmalar',
    icon: 'ShieldAlert',
    color: 'rose',
    description: 'Hech kim ko\'rmasligi kerak bo\'lgan shaxsiy yozuvlar'
  }
];

export const INITIAL_RECORDS: DBRecord[] = [
  {
    id: 'rec_1',
    title: 'Anorbank Visa Karta',
    category: 'finance',
    updatedAt: '2026-06-08T12:00:00Z',
    tags: ['karta', 'bank', 'shaxsiy'],
    securityLevel: 'high',
    fields: [
      { id: 'f1_1', label: 'Karta Raqami', type: 'text', value: '8600 1494 3824 9012' },
      { id: 'f1_2', label: 'Amal Qilish Muddati', type: 'text', value: '12/28' },
      { id: 'f1_3', label: 'CVV Kod', type: 'password', value: '381' },
      { id: 'f1_4', label: 'PIN Kod', type: 'password', value: '8910' },
      { id: 'f1_5', label: 'Bank Ilovasi Paroli', type: 'password', value: 'AnorBank$2026!' }
    ]
  },
  {
    id: 'rec_2',
    title: 'O\'zbekiston Passporti (Firdavs)',
    category: 'personal',
    updatedAt: '2026-06-08T11:45:00Z',
    tags: ['passport', 'hujjat', 'id'],
    securityLevel: 'medium',
    fields: [
      { id: 'f2_1', label: 'Passport Seriya & Raqam', type: 'text', value: 'AD 9845122' },
      { id: 'f2_2', label: 'JShShIR', type: 'text', value: '30408012356124' },
      { id: 'f2_3', label: 'Tug\'ilgan Kuni', type: 'text', value: '15.08.2001' },
      { id: 'f2_4', label: 'Kim Tomonidan Berilgan', type: 'text-area', value: 'Toshkent shahar Chilonzor tuman IIB tomonidan berilgan' }
    ]
  },
  {
    id: 'rec_3',
    title: 'Gmail Asosiy Akkaunt',
    category: 'credentials',
    updatedAt: '2026-06-08T10:15:00Z',
    tags: ['gmail', 'google', 'email'],
    securityLevel: 'critical',
    fields: [
      { id: 'f3_1', label: 'Elektron Pochta', type: 'text', value: 'firdavsnajottalim@gmail.com' },
      { id: 'f3_2', label: 'Parol', type: 'password', value: 'SuperSecretGmailPass2026!' },
      { id: 'f3_3', label: 'Zaxira Kodlari', type: 'text-area', value: '9842-1234, 4512-8822, 1209-1144' },
      { id: 'f3_4', label: 'Ikki Bosqichli Himoya', type: 'text', value: 'Yoqilgan (+998 90 123 45 67)' }
    ]
  },
  {
    id: 'rec_4',
    title: 'AWS Production Server SSH',
    category: 'servers',
    updatedAt: '2026-06-05T08:30:00Z',
    tags: ['aws', 'ssh', 'cloud', 'server'],
    securityLevel: 'critical',
    fields: [
      { id: 'f4_1', label: 'Server IP Manzili', type: 'url', value: '13.244.112.50' },
      { id: 'f4_2', label: 'Foydalanuvchi Nomi', type: 'text', value: 'ubuntu' },
      { id: 'f4_3', label: 'SSH Private Key', type: 'password', value: '-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQYJKoZIhvcNAQEBIbV0\nMnd9YWhmdjEydTloZGFidmRhc2Rhc2Rhc2Rhc2Q=\n-----END OPENSSH PRIVATE KEY-----' },
      { id: 'f4_4', label: 'Port', type: 'number', value: '22' }
    ]
  },
  {
    id: 'rec_5',
    title: 'Hamroh Loyihasi Rejalari',
    category: 'notes',
    updatedAt: '2026-06-07T09:00:00Z',
    tags: ['reja', 'hamroh', 'idea'],
    securityLevel: 'low',
    fields: [
      { id: 'f5_1', label: 'Loyiha Maqsadi', type: 'text-area', value: 'O\'zbekistonda uzoq yo\'nalishdagi haydovchilar va yo\'lovchilarni bog\'lovchi innovatsion xavfsiz transport platformasi.' },
      { id: 'f5_2', label: 'Gipotetiyalar', type: 'text-area', value: '1. Haydovchilarga yo\'lakay pul ishlash qulay.\n2. Yo\'lovchilarga arzon va tez.' },
      { id: 'f5_3', label: 'Asosiy raqobatchi', type: 'text', value: 'Yandex Dostavka, Indriver' }
    ]
  }
];
