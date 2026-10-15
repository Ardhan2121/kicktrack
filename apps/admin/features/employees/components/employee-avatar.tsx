import { getInitials } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/ui/components/avatar";

const AVATAR_URL = "https://api.dicebear.com/10.x/personas/svg?seed=";

export function EmployeeAvatar({ name }: { name: string }) {
  return (
    <Avatar>
      <AvatarImage src={AVATAR_URL + name} />
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
