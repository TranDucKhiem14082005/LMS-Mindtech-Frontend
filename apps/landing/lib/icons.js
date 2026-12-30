import {
  BookOpen, Bot, Brain, CirclePlay, ClipboardCheck, Code, Compass, Gamepad2, GraduationCap, Hammer, HeartHandshake, Lightbulb, MessagesSquare,
  Clock, Globe, Link2, Mail, MapPin, Monitor, Palette, Phone, Presentation, Rocket, Route, Search, ShieldCheck, Sparkles, Star, Target, Trophy, Users,
} from 'lucide-react';

const ICONS = {
  users: Users, heart: HeartHandshake, route: Route, hammer: Hammer, game: Gamepad2, compass: Compass, idea: Lightbulb, book: BookOpen, play: CirclePlay,
  checklist: ClipboardCheck, brain: Brain, code: Code, graduation: GraduationCap, chat: MessagesSquare, rocket: Rocket, search: Search, shield: ShieldCheck,
  sparkles: Sparkles, presentation: Presentation, target: Target, robot: Bot, star: Star, trophy: Trophy, computer: Monitor, palette: Palette,
  phone: Phone, mail: Mail, map: MapPin, clock: Clock, globe: Globe, link: Link2,
};

export const iconOf = (name) => ICONS[name] ?? Star;
