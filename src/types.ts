export interface Part {
  id: string;
  sapCode: string;
  line: string;
  createdAt: number;
}

export interface TrackedList {
  id: string;
  listCode: string;
  startTime: number;
  endTime: number | null;
  status: 'active' | 'finished';
}

export interface WMSItem {
  code: string;
  description: string;
}

export interface WMSGroupData {
  demand: string;
  vmi: string;
  status: string;
  code: string;
  desc: string;
  quantity: number;
  subItems: WMSItem[];
}
