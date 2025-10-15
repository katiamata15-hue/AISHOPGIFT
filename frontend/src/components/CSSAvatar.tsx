import React from 'react';

interface CSSAvatarProps {
  name: string;
  size?: number;
  className?: string;
  id?: string;
}

export const CSSAvatar: React.FC<CSSAvatarProps> = ({ 
  name, 
  size = 48, 
  className = '', 
  id 
}) => {
  // Get initials from name
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate consistent avatar style based on name
  const getAvatarStyle = (name: string, id?: string): any => {
    const seed = id || name.toLowerCase().replace(/\s+/g, '');
    
    // More sophisticated color palettes with realistic skin tones and backgrounds
    const avatarStyles = [
      // Professional business styles
      {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(240, 147, 251, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(79, 172, 254, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      // Warm, friendly styles
      {
        background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(250, 112, 154, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(168, 237, 234, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.5)'
      },
      {
        background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(255, 236, 210, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.5)'
      },
      // Cool, modern styles
      {
        background: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(137, 247, 254, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #fdbb2d 0%, #22c1c3 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(253, 187, 45, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      // Elegant, sophisticated styles
      {
        background: 'linear-gradient(135deg, #e3ffe7 0%, #d9e7ff 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(227, 255, 231, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.6)'
      },
      {
        background: 'linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(150, 251, 196, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.5)'
      },
      // Rich, premium styles
      {
        background: 'linear-gradient(135deg, #667db6 0%, #0082c8, #0082c8, #667db6 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(102, 125, 182, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(247, 151, 30, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.4)'
      },
      // Creative, artistic styles
      {
        background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(255, 154, 158, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.5)'
      },
      {
        background: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(161, 140, 209, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.5)'
      },
      // Nature-inspired styles
      {
        background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(116, 185, 255, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
        textColor: '#2d3748',
        shadow: '0 4px 15px rgba(253, 121, 168, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.4)'
      },
      // Tech-inspired styles
      {
        background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(108, 92, 231, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(0, 184, 148, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      // Warm earth tones
      {
        background: 'linear-gradient(135deg, #d63031 0%, #e17055 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(214, 48, 49, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      },
      {
        background: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
        textColor: '#ffffff',
        shadow: '0 4px 15px rgba(232, 67, 147, 0.4)',
        border: '3px solid rgba(255, 255, 255, 0.3)'
      }
    ];

    // Generate consistent index based on name/id
    const styleIndex = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarStyles.length;
    return avatarStyles[styleIndex];
  };

  const initials = getInitials(name);
  const style = getAvatarStyle(name, id);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full font-bold relative overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        background: style.background,
        color: style.textColor,
        fontSize: size * 0.35,
        minWidth: size,
        minHeight: size,
        boxShadow: style.shadow,
        border: style.border,
        fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
        fontWeight: '600',
        letterSpacing: '0.5px'
      }}
    >
      {/* Subtle overlay for depth */}
      <div 
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0%, transparent 50%)',
          pointerEvents: 'none'
        }}
      />
      
      {/* Initials */}
      <span className="relative z-10" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
        {initials}
      </span>
    </div>
  );
};