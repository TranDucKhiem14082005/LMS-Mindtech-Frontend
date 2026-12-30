import {
  BookOpen, Bot, Brain, CirclePlay, ClipboardCheck, Code, Compass, Gamepad2, GraduationCap, Hammer, HeartHandshake, Lightbulb, MessagesSquare,
  Clock, Globe, Link2, Mail, MapPin, Monitor, Palette, Phone, Presentation, Rocket, Route, Search, ShieldCheck, Sparkles, Star, Target, Trophy, Users,
} from 'lucide-react';

const ICONS = {
  users: ['Nhóm người', Users],
  heart: ['Tận tâm', HeartHandshake],
  route: ['Lộ trình', Route],
  hammer: ['Thực hành', Hammer],
  game: ['Trò chơi', Gamepad2],
  compass: ['La bàn', Compass],
  idea: ['Ý tưởng', Lightbulb],
  book: ['Sách', BookOpen],
  play: ['Phát video', CirclePlay],
  checklist: ['Bài kiểm tra', ClipboardCheck],
  brain: ['Tư duy', Brain],
  code: ['Lập trình', Code],
  graduation: ['Tốt nghiệp', GraduationCap],
  chat: ['Trao đổi', MessagesSquare],
  rocket: ['Tên lửa', Rocket],
  search: ['Tìm kiếm', Search],
  shield: ['An toàn', ShieldCheck],
  sparkles: ['Lấp lánh', Sparkles],
  presentation: ['Thuyết trình', Presentation],
  target: ['Mục tiêu', Target],
  robot: ['Robot', Bot],
  star: ['Ngôi sao', Star],
  trophy: ['Giải thưởng', Trophy],
  computer: ['Máy tính', Monitor],
  palette: ['Mỹ thuật', Palette],
  phone: ['Điện thoại', Phone],
  mail: ['Thư', Mail],
  map: ['Địa điểm', MapPin],
  clock: ['Đồng hồ', Clock],
  globe: ['Website', Globe],
  link: ['Liên kết', Link2],
};

export const iconOf = (name) => ICONS[name]?.[1] ?? Star;
export const ICON_OPTIONS = Object.entries(ICONS).map(([name, [label]]) => [name, label]);
