import ExcelJS from "exceljs";
import type { FestEvent, RegistrationDetail } from "./types";

function safeCellText(value: string): string {
  if (!value) return "";
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFB91C1C" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FF7F1D1D" } },
    };
  });
  row.height = 24;
}

function appendRegistrationsSheet(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  registrations: RegistrationDetail[]
) {
  const safeName =
    sheetName.replace(/[\\/*?:[\]]/g, " ").trim().slice(0, 31) || "Event";
  const sheet = workbook.addWorksheet(safeName);

  sheet.columns = [
    { header: "Registration ID", key: "regId", width: 20 },
    { header: "Registered At", key: "createdAt", width: 22 },
    { header: "Event Title", key: "eventTitle", width: 28 },
    { header: "Team Name", key: "teamName", width: 22 },
    { header: "Role", key: "role", width: 16 },
    { header: "Participant Name", key: "name", width: 24 },
    { header: "Email ID", key: "email", width: 32 },
    { header: "Roll Number", key: "rollNumber", width: 20 },
    { header: "Phone Number", key: "phone", width: 16 },
    { header: "Department", key: "department", width: 24 },
    { header: "Academic Year", key: "academicYear", width: 16 },
    { header: "Notes", key: "notes", width: 28 },
  ];

  styleHeaderRow(sheet.getRow(1));

  for (const reg of registrations) {
    const formattedDate = new Date(reg.createdAt).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    if (reg.members.length > 0) {
      reg.members.forEach((member, idx) => {
        sheet.addRow({
          regId: reg.id,
          createdAt: formattedDate,
          eventTitle: safeCellText(reg.eventTitle),
          teamName: safeCellText(reg.teamName || "-"),
          role: safeCellText(member.role || (idx === 0 ? "Team Leader" : "Member")),
          name: safeCellText(member.name || reg.studentName),
          email: safeCellText(member.email || reg.studentEmail),
          rollNumber: safeCellText(
            member.rollNumber || (idx === 0 ? reg.studentRollNumber : "-")
          ),
          phone: member.phoneNumber || (idx === 0 ? reg.studentPhone : "-"),
          department: idx === 0 ? safeCellText(reg.studentDepartment) : "-",
          academicYear: idx === 0 ? safeCellText(reg.studentAcademicYear) : "-",
          notes: idx === 0 ? safeCellText(reg.notes || "-") : "-",
        });
      });
    } else {
      sheet.addRow({
        regId: reg.id,
        createdAt: formattedDate,
        eventTitle: safeCellText(reg.eventTitle),
        teamName: safeCellText(reg.teamName || "Solo"),
        role: "Solo Participant",
        name: safeCellText(reg.studentName),
        email: safeCellText(reg.studentEmail),
        rollNumber: safeCellText(reg.studentRollNumber),
        phone: reg.studentPhone,
        department: safeCellText(reg.studentDepartment),
        academicYear: safeCellText(reg.studentAcademicYear),
        notes: safeCellText(reg.notes || "-"),
      });
    }
  }

  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = "A1:L1";
}

export async function buildEventRegistrationsWorkbook(
  event: FestEvent,
  registrations: RegistrationDetail[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Amritotsavam 2026 Portal";
  workbook.created = new Date();

  appendRegistrationsSheet(workbook, event.title, registrations);
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function buildAllEventsWorkbook(
  events: FestEvent[],
  allRegistrations: RegistrationDetail[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Amritotsavam 2026 Portal";
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Summary");
  summarySheet.columns = [
    { header: "Event Title", key: "title", width: 32 },
    { header: "Category", key: "category", width: 18 },
    { header: "Status", key: "status", width: 14 },
    { header: "Date", key: "date", width: 14 },
    { header: "Time", key: "time", width: 14 },
    { header: "Venue", key: "venue", width: 26 },
    { header: "Confirmed Entries", key: "count", width: 18 },
    { header: "Total Participants", key: "headcount", width: 18 },
    { header: "Max Capacity", key: "capacity", width: 16 },
  ];
  styleHeaderRow(summarySheet.getRow(1));

  for (const ev of events) {
    const evRegs = allRegistrations.filter((r) => r.eventId === ev.id);
    const totalHeadcount = evRegs.reduce(
      (sum, r) => sum + Math.max(1, r.totalMembers || r.members.length || 1),
      0
    );
    summarySheet.addRow({
      title: safeCellText(ev.title),
      category: safeCellText(ev.category),
      status: ev.status,
      date: ev.eventDate,
      time: ev.eventTime,
      venue: safeCellText(ev.venue),
      count: evRegs.length,
      headcount: totalHeadcount,
      capacity: ev.maxParticipants,
    });
  }
  summarySheet.views = [{ state: "frozen", ySplit: 1 }];
  summarySheet.autoFilter = "A1:I1";

  const usedNames = new Set<string>(["Summary"]);
  for (const ev of events) {
    const evRegs = allRegistrations.filter((r) => r.eventId === ev.id);
    const base = ev.title.replace(/[\\/*?:[\]]/g, " ").trim().slice(0, 27) || "Event";
    let candidate = base;
    let suffix = 1;
    while (usedNames.has(candidate)) {
      candidate = `${base.slice(0, 27)}_${suffix++}`;
    }
    usedNames.add(candidate);
    appendRegistrationsSheet(workbook, candidate, evRegs);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
