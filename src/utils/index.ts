export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  return dateStr;
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(timeStr: string): string {
  return timeStr.substring(0, 5);
}

export function getStatusBadge(status: string): { label: string; className: string } {
  const statusMap: Record<string, { label: string; className: string }> = {
    pending: { label: '待确认', className: 'bg-yellow-100 text-yellow-800' },
    confirmed: { label: '已确认', className: 'bg-blue-100 text-blue-800' },
    completed: { label: '已完成', className: 'bg-green-100 text-green-800' },
    cancelled: { label: '已取消', className: 'bg-gray-100 text-gray-800' },
  };
  return statusMap[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
}

export function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const totalMinutes = h * 60 + m + minutes;
  const newH = Math.floor(totalMinutes / 60) % 24;
  const newM = totalMinutes % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

export function getMonthString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export function getWeekDates(date: Date = new Date()): Date[] {
  const result: Date[] = [];
  const current = new Date(date);
  const day = current.getDay();
  const diff = current.getDate() - day + (day === 0 ? -6 : 1);
  current.setDate(diff);
  
  for (let i = 0; i < 7; i++) {
    result.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return result;
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
