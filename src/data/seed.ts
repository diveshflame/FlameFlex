import type { ShopSnapshot } from "@/domain";

function formatOffsetDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createSeedSnapshot(): ShopSnapshot {
  const today = formatOffsetDate(0);
  const tomorrow = formatOffsetDate(1);
  const inTwoDays = formatOffsetDate(2);
  const yesterday = formatOffsetDate(-1);

  return {
    materials: [
      {
        id: "standard-flex",
        name: "Standard Flex",
        description: "Regular outdoor banner material",
        ratePaise: 1800,
        stockSqFt: 240,
        reorderAt: 60,
      },
      {
        id: "biodegradable-flex",
        name: "Biodegradable Flex",
        description: "Eco-friendly PVC-free banner option",
        ecoFriendly: true,
        ratePaise: 3000,
        stockSqFt: 140,
        reorderAt: 40,
      },
      {
        id: "vinyl",
        name: "Vinyl",
        description: "Self-adhesive print for glass, boards, and vehicles",
        ratePaise: 3500,
        stockSqFt: 28,
        reorderAt: 35,
      },
      {
        id: "sunboard",
        name: "Sunboard",
        description: "Rigid foam sheet sign for shops and indoor display",
        ratePaise: 6000,
        stockSqFt: 55,
        reorderAt: 25,
      },
    ],
    extraCharges: {
      designAndFinishingPaise: 15000,
    },
    orders: [
      {
        id: "GS-1003",
        customer: {
          name: "Green Leaf Organics",
          mobile: "9845001122",
        },
        items: [
          {
            id: "item-1003-1",
            materialId: "biodegradable-flex",
            materialName: "Biodegradable Flex",
            widthFt: 6,
            heightFt: 3,
            wording: "Fresh Organic Produce — Open Daily 7 AM to 9 PM",
            colour: "#15803d",
            ratePaiseSnapshot: 3000,
          },
        ],
        stage: "New",
        payments: [],
        neededBy: inTwoDays,
        createdAt: new Date().toISOString(),
        designAndFinishingPaiseSnapshot: 15000,
        stockDeducted: false,
      },
      {
        id: "GS-1002",
        customer: {
          name: "Nandini Dental Clinic",
          mobile: "9900112233",
        },
        items: [
          {
            id: "item-1002-1",
            materialId: "sunboard",
            materialName: "Sunboard",
            widthFt: 4,
            heightFt: 2,
            wording: "Nandini Dental Care — 1st Floor",
            colour: "#1d4ed8",
            ratePaiseSnapshot: 6000,
            attachmentName: "clinic-logo.pdf",
          },
        ],
        stage: "Printed",
        payments: [
          {
            id: "pay-1002-1",
            date: yesterday,
            amountPaise: 40000,
            note: "UPI advance",
          },
        ],
        neededBy: tomorrow,
        createdAt: new Date(Date.now() - 86_400_000).toISOString(),
        designAndFinishingPaiseSnapshot: 15000,
        stockDeducted: true,
      },
      {
        id: "GS-1001",
        customer: {
          name: "Suresh Bakery",
          mobile: "9880123456",
        },
        items: [
          {
            id: "item-1001-1",
            materialId: "standard-flex",
            materialName: "Standard Flex",
            widthFt: 8,
            heightFt: 4,
            wording: "Suresh Hot Bakery — Fresh Cakes & Puffs",
            colour: "#c2410c",
            ratePaiseSnapshot: 1800,
          },
        ],
        stage: "Proof approved",
        payments: [
          {
            id: "pay-1001-1",
            date: yesterday,
            amountPaise: 30000,
            note: "Cash advance",
          },
        ],
        neededBy: today,
        createdAt: new Date(Date.now() - 172_800_000).toISOString(),
        designAndFinishingPaiseSnapshot: 15000,
        stockDeducted: false,
      },
    ],
    expenses: [
      {
        id: "exp-2",
        date: today,
        note: "Eyelets and nylon rope pack",
        amountPaise: 24000,
      },
      {
        id: "exp-1",
        date: yesterday,
        note: "Solvent ink bottle (Cyan & Magenta)",
        amountPaise: 85000,
      },
    ],
    nextOrderNumber: 1004,
  };
}
