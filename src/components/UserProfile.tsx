interface UserProfileProps {
  name: string;
  username: string;
  avatar?: string;
}

export const UserProfile = ({ name, username, avatar }: UserProfileProps) => {
  return (
    <div className="flex items-center space-x-3">
      <div className="text-right">
        <p className="text-foreground font-medium text-sm">{name}</p>
        <p className="text-muted-foreground text-xs">{username}</p>
      </div>
      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
        {avatar ? (
          <img src={avatar} alt={name} className="w-full h-full rounded-full" />
        ) : (
          <span className="text-primary-foreground font-semibold text-sm">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};