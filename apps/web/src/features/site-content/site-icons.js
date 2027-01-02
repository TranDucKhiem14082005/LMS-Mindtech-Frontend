import {
  BookOpen, Bot, Brain, CirclePlay, ClipboardCheck, Code, Compass, Gamepad2, GraduationCap, Hammer, HeartHandshake, Lightbulb, MessagesSquare,
  Clock, Globe, Link2, Mail, MapPin, Monitor, Palette, Phone, Presentation, Rocket, Route, Search, ShieldCheck, Sparkles, Star, Target, Trophy, Users,
} from 'lucide-react';
import { t } from '../../i18n/i18n.js';

const ICONS = {
  users: [t('Nhóm người'), Users],
  heart: [t('Tận tâm'), HeartHandshake],
  route: [t('Lộ trình'), Route],
  hammer: [t('Thực hành'), Hammer],
  game: [t('Trò chơi'), Gamepad2],
  compass: [t('La bàn'), Compass],
  idea: [t('Ý tưởng'), Lightbulb],
  book: [t('Sách'), BookOpen],
  play: [t('Phát video'), CirclePlay],
  checklist: [t('Bài kiểm tra'), ClipboardCheck],
  brain: [t('Tư duy'), Brain],
  code: [t('Lập trình'), Code],
  graduation: [t('Tốt nghiệp'), GraduationCap],
  chat: [t('Trao đổi'), MessagesSquare],
  rocket: [t('Tên lửa'), Rocket],
  search: [t('Tìm kiếm'), Search],
  shield: [t('An toàn'), ShieldCheck],
  sparkles: [t('Lấp lánh'), Sparkles],
  presentation: [t('Thuyết trình'), Presentation],
  target: [t('Mục tiêu'), Target],
  robot: ['Robot', Bot],
  star: [t('Ngôi sao'), Star],
  trophy: [t('Giải thưởng'), Trophy],
  computer: [t('Máy tính'), Monitor],
  palette: [t('Mỹ thuật'), Palette],
  phone: [t('Điện thoại'), Phone],
  mail: [t('Thư'), Mail],
  map: [t('Địa điểm'), MapPin],
  clock: [t('Đồng hồ'), Clock],
  globe: ['Website', Globe],
  link: [t('Liên kết'), Link2],
};

export const iconOf = (name) => ICONS[name]?.[1] ?? Star;
export const ICON_OPTIONS = Object.entries(ICONS).map(([name, [label]]) => [name, label]);
