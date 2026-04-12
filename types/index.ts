export interface Book {
    id: string;
    title: string;
    author: string;
    pcsTotal: number;
    pcsBorrowed: number;
    imageUri: string | null;  // local file:// URI
    addedAt: string;          // ISO date string
}

export interface Borrower {
    id: string;
    name: string;
    email: string;
    phone: string;
    imageUri: string | null;  // local file:// URI
    bookId: string;
    bookTitle: string;
    issuedDate: string;       // ISO date string
    dueDate: string;          // ISO date string (issuedDate + 28 days)
    conditionOnCollection: 'Good' | 'Fair' | 'Poor';
    conditionOnReturn: 'Good' | 'Fair' | 'Poor' | null;
    returnedAt: string | null;
    emailSent: boolean;       // whether the 4-week reminder was sent
}