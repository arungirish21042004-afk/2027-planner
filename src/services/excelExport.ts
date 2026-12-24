import ExcelJS from 'exceljs';
import type { TimeEntry } from '../domain/models';

export async function exportTimeEntriesToExcel(entries: TimeEntry[]) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Komorebi 2027 Planner';
  wb.created = new Date();

  const sheet = wb.addWorksheet('Time Entries');
  sheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Start', key: 'startTime', width: 10 },
    { header: 'End', key: 'endTime', width: 10 },
    { header: 'Category', key: 'category', width: 14 },
    { header: 'Duration (min)', key: 'durationMin', width: 16 },
    { header: 'Note', key: 'note', width: 32 },
  ];

  sheet.getRow(1).font = { bold: true };
  entries.forEach((e) => {
    sheet.addRow({
      date: e.date,
      startTime: e.startTime,
      endTime: e.endTime,
      category: e.category,
      durationMin: e.durationMin,
      note: e.note || '',
    });
  });

  const summary = wb.addWorksheet('Summary');
  summary.columns = [
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Total Minutes', key: 'minutes', width: 16 },
    { header: 'Total Hours', key: 'hours', width: 14 },
  ];
  summary.getRow(1).font = { bold: true };

  const totals = new Map<string, number>();
  entries.forEach((e) => {
    totals.set(e.category, (totals.get(e.category) || 0) + e.durationMin);
  });
  Array.from(totals.entries()).forEach(([category, minutes]) => {
    summary.addRow({
      category,
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
    });
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `komorebi-time-tracker-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
