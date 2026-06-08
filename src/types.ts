export interface DBField {
  id: string;
  label: string;
  type: 'text' | 'password' | 'url' | 'number' | 'text-area';
  value: string;
}

export interface DBRecord {
  id: string;
  title: string;
  category: string;
  updatedAt: string;
  fields: DBField[];
  tags: string[];
  securityLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface DBCategory {
  id: string;
  name: string;
  icon: string; // Lucide icon string name
  color: string; // Tailwind color class
  description: string;
}

export interface DBSchema {
  records: DBRecord[];
  categories: DBCategory[];
  pinCode: string;
  isSetup: boolean;
  theme: 'slate' | 'cyber' | 'emerald';
}
