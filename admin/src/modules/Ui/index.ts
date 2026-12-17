/* Публичный API модуля Ui: наружу — только отсюда (FEOD: глубокие импорты
   внутрь модуля запрещены). Каждый каталог components/ui/<имя>/index.ts уже
   ре-экспортирует свои части — здесь они собираются под shadcn-именами. */

export { Button, buttonVariants } from "./components/ui/button";
export type { ButtonVariants } from "./components/ui/button";

export { Input } from "./components/ui/input";
export { Textarea } from "./components/ui/textarea";

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemText,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog";

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/ui/sheet";

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";

export { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
export { Checkbox } from "./components/ui/checkbox";
export { Switch } from "./components/ui/switch";
export { Badge, badgeVariants } from "./components/ui/badge";
export type { BadgeVariants } from "./components/ui/badge";
export { Skeleton } from "./components/ui/skeleton";

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/ui/tooltip";

export { default as UiIcon } from "./components/icons/UiIcon.vue";
export type { UiIconName } from "./components/icons/UiIcon.vue";
export { default as UiLogo } from "./components/UiLogo.vue";
export { default as UiCover } from "./components/UiCover.vue";

export { default as UiPanel } from "./components/UiPanel.vue";
export { default as UiPill } from "./components/UiPill.vue";
export { default as UiKpiStrip } from "./components/UiKpiStrip.vue";
export { default as UiKpi } from "./components/UiKpi.vue";
export { default as UiEmpty } from "./components/UiEmpty.vue";
export { default as UiCardLink } from "./components/UiCardLink.vue";
export { default as UiSearch } from "./components/UiSearch.vue";
export { default as UiIconBtn } from "./components/UiIconBtn.vue";
export { default as UiAvatar } from "./components/UiAvatar.vue";
export { default as UiCountCard } from "./components/UiCountCard.vue";
export { default as UiRows } from "./components/UiRows.vue";
export { default as UiProgress } from "./components/UiProgress.vue";
export { default as UiHeatStrip } from "./components/UiHeatStrip.vue";
