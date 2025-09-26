export type ClassificationResult = {
    hazardous: boolean;
    score: number;
    matched: string[];
  };
  

export type Booking = {
    id: string;
    customerName?: string;
    companyName?: string;
    date?: string;
    description?: string;
    products?: string[] | string;
    internalNotes?: string;
    classification?: ClassificationResult;
  };
  
