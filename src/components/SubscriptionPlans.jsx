import React from 'react';
import { Button, Space, Tag } from 'antd';
import { ProCard } from '@ant-design/pro-components';
import { CheckCircleFilled, CheckOutlined } from '@ant-design/icons';
import './SubscriptionPlans.css';

const SubscriptionPlans = () => {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      interval: '/month',
      active: true,
      features: [
        'Up to 10 Snips',
        'Up to 10 PDF Pages',
        '2x extra usage with .edu email address signup'
      ],
      buttonText: 'Current plan',
      buttonDisabled: true
    },
    {
      name: 'Pro Yearly',
      price: '$4.15',
      interval: '/month',
      discount: '17% off',
      billingInfo: 'Billed yearly $49.90',
      features: [
        'No limitation on monthly usage',
        'Up to 60,000 Snips',
        'Up to 6,000 PDF pages',
        'Unlimited document export to other formats',
        'Extra usage available'
      ],
      buttonText: 'Upgrade'
    },
    {
      name: 'Pro Monthly',
      price: '$4.99',
      interval: '/month',
      features: [
        'Up to 5,000 Snips',
        'Up to 500 PDF pages',
        'Unlimited document export to other formats',
        'Extra usage available'
      ],
      buttonText: 'Upgrade'
    }
  ];

  return (
    <div className="subscription-plans">
      <Space size={16} align="stretch">
        {plans.map((plan, index) => (
          <ProCard
            key={index}
            className={`plan-container ${plan.active ? 'active' : ''}`}
            bordered
            hoverable
            style={{ width: 300 }}
          >
            {plan.discount && <Tag color="orange" className="price-tag">{plan.discount}</Tag>}
            
            <div className="plan-title-container">
              <h3 className="plan-title">{plan.name}</h3>
            </div>
            
            <div className="plan-price-container">
              <div className="plan-price-title">
                <div className="plan-price">{plan.price}</div>
                <span className="price-per">{plan.interval}</span>
              </div>
              {plan.billingInfo && <div className="billing-interval">{plan.billingInfo}</div>}
            </div>
            
            <ul className="plan-features">
              {plan.features.map((feature, i) => (
                <li key={i}>
                  <CheckCircleFilled style={{ color: '#52c41a', marginRight: 8 }} />
                  <span dangerouslySetInnerHTML={{ __html: feature }} />
                </li>
              ))}
            </ul>
            
            <div className="plan-action">
              <Button 
                type={plan.active ? 'default' : 'primary'} 
                disabled={plan.buttonDisabled}
                block
              >
                {plan.buttonText}
              </Button>
            </div>
          </ProCard>
        ))}
      </Space>
    </div>
  );
};

export default SubscriptionPlans;
