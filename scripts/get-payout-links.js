const { PrismaClient } = require("@prisma/client");
const fs = require("fs");

const p = new PrismaClient();

async function main() {
  const payout = await p.payout.findFirst({
    where: { status: "PENDING" },
  });
  
  if (!payout) {
    fs.writeFileSync("payout-links.txt", "No pending payout found");
    return;
  }

  const content = `
PAYOUT APPROVAL LINKS
=====================
Payout ID: ${payout.id}
Amount: Rs.${payout.amount}

APPROVE URL (copy this to browser):
http://localhost:3000/api/admin/payouts/approve?token=${payout.approvalToken}&action=approve

REJECT URL:
http://localhost:3000/api/admin/payouts/approve?token=${payout.approvalToken}&action=reject
=====================
`;

  fs.writeFileSync("payout-links.txt", content);
  console.log("Links saved to payout-links.txt");
}

main().finally(() => p.$disconnect());
