/**
 * Comprehensive Ant Design Component Mocks
 * These mocks provide better testing capabilities than the basic ones
 */

import React from 'react';


// Form Mock with better functionality
export const Form = ({ children, onFinish, form, ...props }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onFinish) {
      // Simulate form values
      const formData = {};
      const inputs = e.target.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        if (input.name) {
          formData[input.name] = input.value;
        }
      });
      onFinish(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} {...props}>
      {children}
    </form>
  );
};

Form.Item = ({ children, label, name, rules, ...props }) => (
  <div className="ant-form-item" {...props}>
    {label && <label htmlFor={name}>{label}</label>}
    {React.cloneElement(children, { name, id: name })}
  </div>
);

Form.useForm = () => {
  const [values, setValues] = React.useState({});
  
  return [{
    getFieldValue: (name) => values[name],
    setFieldsValue: (newValues) => setValues({ ...values, ...newValues }),
    resetFields: () => setValues({}),
    validateFields: () => Promise.resolve(values),
    submit: () => {},
  }];
};

// Input with change tracking
export const Input = React.forwardRef(({ onChange, ...props }, ref) => {
  const handleChange = (e) => {
    if (onChange) onChange(e);
  };
  
  return <input ref={ref} onChange={handleChange} {...props} />;
});

Input.Password = React.forwardRef((props, ref) => (
  <Input ref={ref} type="password" {...props} />
));

Input.TextArea = React.forwardRef((props, ref) => (
  <textarea ref={ref} {...props} />
));

Input.Search = React.forwardRef(({ onSearch, ...props }, ref) => {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(e.target.value);
    }
  };
  
  return <Input ref={ref} onKeyPress={handleKeyPress} {...props} />;
});

// Select with options
export const Select = ({ children, options, onChange, value, ...props }) => {
  const handleChange = (e) => {
    if (onChange) onChange(e.target.value);
  };
  
  return (
    <select value={value} onChange={handleChange} {...props}>
      {options ? options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      )) : children}
    </select>
  );
};

Select.Option = ({ children, ...props }) => (
  <option {...props}>{children}</option>
);

// Button with loading state
export const Button = ({ children, loading, icon, ...props }) => (
  <button disabled={loading || props.disabled} {...props}>
    {loading && <span>Loading...</span>}
    {icon && <span className="anticon">{icon}</span>}
    {children}
  </button>
);

Button.Group = ({ children, ...props }) => (
  <div className="ant-btn-group" {...props}>{children}</div>
);

// Switch component
export const Switch = ({ checked, onChange, loading, ...props }) => {
  const handleChange = () => {
    if (!loading && onChange) onChange(!checked);
  };
  
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={handleChange}
      disabled={loading}
      {...props}
    >
      {checked ? 'ON' : 'OFF'}
    </button>
  );
};

// Modal with better testing
export const Modal = ({ visible, open, children, onCancel, onOk, footer, ...props }) => {
  const isVisible = visible ?? open;
  
  if (!isVisible) return null;
  
  return (
    <div className="ant-modal" role="dialog" {...props}>
      <div className="ant-modal-content">
        <button className="ant-modal-close" onClick={onCancel}>×</button>
        {props.title && <div className="ant-modal-header">{props.title}</div>}
        <div className="ant-modal-body">{children}</div>
        {footer !== null && (
          <div className="ant-modal-footer">
            {footer || (
              <>
                <Button onClick={onCancel}>Cancel</Button>
                <Button onClick={onOk} type="primary">OK</Button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Table with basic functionality
export const Table = ({ dataSource = [], columns = [], rowKey = 'key', ...props }) => (
  <table {...props}>
    <thead>
      <tr>
        {columns.map(col => (
          <th key={col.key || col.dataIndex}>{col.title}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {dataSource.map((row, index) => (
        <tr key={row[rowKey] || index}>
          {columns.map(col => (
            <td key={col.key || col.dataIndex}>
              {col.render ? col.render(row[col.dataIndex], row) : row[col.dataIndex]}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

// List component
export const List = ({ dataSource = [], renderItem, ...props }) => (
  <ul {...props}>
    {dataSource.map((item, index) => (
      <li key={item.key || index}>
        {renderItem(item, index)}
      </li>
    ))}
  </ul>
);

List.Item = ({ children, actions, ...props }) => (
  <div className="ant-list-item" {...props}>
    <div className="ant-list-item-content">{children}</div>
    {actions && <div className="ant-list-item-actions">{actions}</div>}
  </div>
);

List.Item.Meta = ({ title, description, avatar }) => (
  <div className="ant-list-item-meta">
    {avatar && <div className="ant-list-item-meta-avatar">{avatar}</div>}
    <div className="ant-list-item-meta-content">
      {title && <div className="ant-list-item-meta-title">{title}</div>}
      {description && <div className="ant-list-item-meta-description">{description}</div>}
    </div>
  </div>
);

// Tabs component
export const Tabs = ({ children, defaultActiveKey, onChange, ...props }) => {
  const [activeKey, setActiveKey] = React.useState(defaultActiveKey || '1');
  
  const handleChange = (key) => {
    setActiveKey(key);
    if (onChange) onChange(key);
  };
  
  return (
    <div className="ant-tabs" {...props}>
      <div className="ant-tabs-nav">
        {React.Children.map(children, child => (
          <button
            key={child.key}
            className={activeKey === child.key ? 'active' : ''}
            onClick={() => handleChange(child.key)}
          >
            {child.props.tab}
          </button>
        ))}
      </div>
      <div className="ant-tabs-content">
        {React.Children.map(children, child => 
          activeKey === child.key ? child : null
        )}
      </div>
    </div>
  );
};

Tabs.TabPane = ({ children, ...props }) => children;

// TabPane should also be accessible as a separate export
export const TabPane = Tabs.TabPane;

// Message mock
let messageQueue = [];

export const message = {
  success: (content) => {
    messageQueue.push({ type: 'success', content });
    return Promise.resolve();
  },
  error: (content) => {
    messageQueue.push({ type: 'error', content });
    return Promise.resolve();
  },
  warning: (content) => {
    messageQueue.push({ type: 'warning', content });
    return Promise.resolve();
  },
  info: (content) => {
    messageQueue.push({ type: 'info', content });
    return Promise.resolve();
  },
  loading: (content) => {
    messageQueue.push({ type: 'loading', content });
    return Promise.resolve();
  },
  _getMessages: () => messageQueue,
  _clearMessages: () => { messageQueue = []; },
};

// Theme mock
const mockToken = {
  colorPrimary: '#1890ff',
  colorSuccess: '#52c41a',
  colorWarning: '#faad14',
  colorError: '#f5222d',
  colorInfo: '#1890ff',
  borderRadius: 4
};

const useToken = () => ({
  token: mockToken
});

export const theme = {
  token: mockToken,
  useToken
};

// Icons mock
export const CalculatorOutlined = () => <span className="anticon anticon-calculator" />;
export const CopyOutlined = () => <span className="anticon anticon-copy" />;
export const CheckOutlined = () => <span className="anticon anticon-check" />;

// Tooltip mock
export const Tooltip = ({ title, children, ...props }) => (
  <div title={title} {...props}>{children}</div>
);

// Pagination component
export const Pagination = ({ 
  current = 1, 
  pageSize = 10, 
  total = 0, 
  onChange,
  ...props 
}) => {
  const totalPages = Math.ceil(total / pageSize);
  
  return (
    <div className="ant-pagination" {...props}>
      <button 
        disabled={current <= 1}
        onClick={() => onChange && onChange(current - 1, pageSize)}
      >
        Previous
      </button>
      <span>Page {current} of {totalPages}</span>
      <button 
        disabled={current >= totalPages}
        onClick={() => onChange && onChange(current + 1, pageSize)}
      >
        Next
      </button>
    </div>
  );
};

// Card component
export const Card = ({ children, title, onClick, hoverable, ...props }) => (
  <div 
    className="ant-card" 
    onClick={onClick}
    style={{ cursor: hoverable || onClick ? 'pointer' : 'default' }}
    {...props}
  >
    {title && <div className="ant-card-head">{title}</div>}
    <div className="ant-card-body">{children}</div>
  </div>
);

// Spin component  
export const Spin = ({ spinning, children, size, ...props }) => (
  spinning ? <div className="ant-spin" {...props}>Loading...</div> : children
);

// Empty component
export const Empty = ({ description, ...props }) => (
  <div className="ant-empty" {...props}>{description || 'No Data'}</div>
);

// Typography component
export const Typography = {
  Title: ({ children, level, ...props }) => {
    const Tag = `h${level || 1}`;
    return React.createElement(Tag, props, children);
  },
  Text: ({ children, ...props }) => <span {...props}>{children}</span>,
  Paragraph: ({ children, ...props }) => <p {...props}>{children}</p>,
};

// Additional components
export const Image = ({ src, alt, ...props }) => <img src={src} alt={alt} {...props} />;
export const Tag = ({ children, ...props }) => <span className="ant-tag" {...props}>{children}</span>;

// Layout component with Header, Content, Footer, Sider
export const Layout = ({ children, ...props }) => <div className="ant-layout" {...props}>{children}</div>;
Layout.Header = ({ children, ...props }) => <header className="ant-layout-header" {...props}>{children}</header>;
Layout.Content = ({ children, ...props }) => <main className="ant-layout-content" {...props}>{children}</main>;
Layout.Footer = ({ children, ...props }) => <footer className="ant-layout-footer" {...props}>{children}</footer>;
Layout.Sider = ({ children, ...props }) => <aside className="ant-layout-sider" {...props}>{children}</aside>;

// Theme is already exported above in the named exports section

// Export all mocks
export default {
  Form,
  Input,
  Select,
  Button,
  Switch,
  Modal,
  Table,
  List,
  Tabs,
  Pagination,
  Card,
  Spin,
  Empty,
  message,
  theme,
  // Add more components as needed
  Row: ({ children, ...props }) => <div className="ant-row" {...props}>{children}</div>,
  Col: ({ children, ...props }) => <div className="ant-col" {...props}>{children}</div>,
  Space: ({ children, ...props }) => <div className="ant-space" {...props}>{children}</div>,
  Progress: ({ percent, type, strokeColor, ...props }) => (
    <div className="ant-progress" data-percent={percent} {...props}>
      <div className="ant-progress-inner">
        <div className="ant-progress-bg" style={{ width: `${percent}%`, backgroundColor: strokeColor }} />
      </div>
      <span className="ant-progress-text">{percent}%</span>
    </div>
  ),
  Tag: ({ children, ...props }) => <span className="ant-tag" {...props}>{children}</span>,
  Divider: () => <hr className="ant-divider" />,
  Result: ({ status, title, subTitle, extra, children, ...props }) => (
    <div className="ant-result" {...props}>
      {status && <div className="ant-result-icon">{status}</div>}
      {title && <div className="ant-result-title">{title}</div>}
      {subTitle && <div className="ant-result-subtitle">{subTitle}</div>}
      {extra && <div className="ant-result-extra">{extra}</div>}
      {children}
    </div>
  ),
  Layout: Layout,
  Typography: {
    Title: ({ children, level, ...props }) => {
      const Tag = `h${level || 1}`;
      return <Tag {...props}>{children}</Tag>;
    },
    Text: ({ children, ...props }) => <span {...props}>{children}</span>,
    Paragraph: ({ children, ...props }) => <p {...props}>{children}</p>,
  },
  Tooltip,
  CalculatorOutlined,
  CopyOutlined,
  CheckOutlined,
};