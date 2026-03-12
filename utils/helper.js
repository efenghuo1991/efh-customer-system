// 日期格式化
export const formatDate = (timestamp, format = 'yyyy-MM-dd') => {
  if (!timestamp) return '未知日期';
  const date = new Date(timestamp * 1000); // 假设时间戳是秒级
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day);
};
// 时间格式化
export const formatTime = (timestamp, format = 'yyyy-MM-dd HH:mm:ss') => {
  if (!timestamp) return '未知时间';

  const date = new Date(timestamp * 1000); // 假设时间戳是秒级
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('yyyy', year)
    .replace('MM', month)
    .replace('dd', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};
// 时长格式化
// 示例：formatDuration(125) => "2小时5分钟"
// 示例：formatDuration(45) => "45分钟"
export const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return '0分钟';
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  return hours > 0 
    ? `${hours}小时${mins > 0 ? mins + '分钟' : ''}` 
    : `${mins}分钟`;
};