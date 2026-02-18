// frontend/src/components/common/Icon.tsx
import React from 'react';
import * as Icons from 'react-icons/all';

interface IconProps {
  name: keyof typeof Icons;
  size?: number | string;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = 'currentColor',
  className,
  style,
  onClick
}) => {
  const IconComponent = Icons[name] as React.ComponentType<{
    size?: number | string;
    color?: string;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
  }>;

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in react-icons`);
    return null;
  }

  return (
    <IconComponent
      size={size}
      color={color}
      className={className}
      style={style}
      onClick={onClick}
    />
  );
};

export default Icon;