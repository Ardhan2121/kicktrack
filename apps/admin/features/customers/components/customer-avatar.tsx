import { getInitials } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/ui/components/avatar";

const AVATAR_URL = "https://api.dicebear.com/10.x/lorelei/svg?seed=";

export function CustomerAvatar({ name }: { name: string }) {
  return (
    <Avatar>
      <AvatarImage src={AVATAR_URL + name} alt={name} />
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}
