/**
 * 跳转链接配置文件 - T1版本
 * 统一管理所有外部跳转链接
 * 支持 Google Analytics 转换事件追踪
 */

// ===========================================
// 跳转链接配置
// ===========================================
const JUMP_CONFIG = {
    // 主要跳转链接 - 修改这里即可更新所有跳转
    mainUrl: './1.html',
    
    // 备用链接（可选）
    backupUrl: './1.html',
    
    // Google Ads 转换事件配置
    googleAds: {
        // Google Ads 转换ID（请替换为您的转换ID）
        conversionId: 'AW-XXXXXXXXXX', // 请替换为您的Google Ads转换ID
        
        // 转换标签（请替换为您的转换标签）
        conversionLabel: 'xxxxxxxxxxxxxxxx', // 请替换为您的转换标签
        
        // 转换值（美元）
        conversionValue: 1.00,
        
        // 货币代码
        currencyCode: 'USD'
    },
    
    // 页面配置 - T1使用新的ID
    pages: {
        // t1 页面配置（使用v2-前缀的ID）
        't1': {
            buttonSelectors: ['#v2-cta-button'],
            eventName: 'stock_analysis_click',
            conversionValue: 1
        },
        
        // 兼容原bendi1配置
        'bendi1': {
            buttonSelectors: ['#v2-cta-button'],
            eventName: 'stock_analysis_click',
            conversionValue: 1
        }
    }
};

// ===========================================
// Google Ads 转换事件追踪函数
// ===========================================
function trackGoogleAdsConversion(eventName, value = 1, currency = 'USD') {
    try {
        const config = JUMP_CONFIG.googleAds;
        
        // 方法1: 使用 gtag (推荐)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
                'send_to': `${config.conversionId}/${config.conversionLabel}`,
                'value': config.conversionValue,
                'currency': config.currencyCode,
                'transaction_id': Date.now().toString()
            });
            
            console.log(`✅ Google Ads 转换事件已发送 (gtag): ${config.conversionId}/${config.conversionLabel}, 价值: ${config.conversionValue} ${config.currencyCode}`);
        }
        
        // 方法2: 使用 Google Ads 转换脚本 (备用)
        else {
            // 动态加载 Google Ads 转换脚本
            const script = document.createElement('script');
            script.src = `https://www.googletagmanager.com/gtag/js?id=${config.conversionId}`;
            script.async = true;
            document.head.appendChild(script);
            
            script.onload = function() {
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'conversion', {
                        'send_to': `${config.conversionId}/${config.conversionLabel}`,
                        'value': config.conversionValue,
                        'currency': config.currencyCode,
                        'transaction_id': Date.now().toString()
                    });
                    
                    console.log(`✅ Google Ads 转换事件已发送 (动态加载): ${config.conversionId}/${config.conversionLabel}`);
                }
            };
        }
        
        // 方法3: 使用传统的 Google Ads 转换代码 (最后备用)
        setTimeout(() => {
            if (typeof gtag === 'undefined') {
                // 创建转换像素
                const img = document.createElement('img');
                img.height = 1;
                img.width = 1;
                img.style.display = 'none';
                img.src = `https://www.googleadservices.com/pagead/conversion/${config.conversionId}/?label=${config.conversionLabel}&guid=ON&script=0&value=${config.conversionValue}`;
                document.body.appendChild(img);
                
                console.log(`✅ Google Ads 转换像素已发送: ${config.conversionId}/${config.conversionLabel}`);
            }
        }, 500);
        
    } catch (error) {
        console.error('❌ Google Ads 转换事件追踪失败:', error);
    }
}

// ===========================================
// 跳转处理函数
// ===========================================
function handleJump(eventName, pageType = 'default') {
    try {
        // 获取页面配置
        const pageConfig = JUMP_CONFIG.pages[pageType] || JUMP_CONFIG.pages['t1'];
        
        // 发送 Google Ads 转换事件
        trackGoogleAdsConversion(eventName || pageConfig.eventName, pageConfig.conversionValue);
        
        // 延迟跳转（确保事件发送完成）
        setTimeout(() => {
            // 尝试跳转到主链接
            try {
                window.location.href = JUMP_CONFIG.mainUrl;
                console.log(`🚀 跳转到: ${JUMP_CONFIG.mainUrl}`);
            } catch (error) {
                // 如果主链接失败，尝试备用链接
                console.warn('⚠️ 主链接跳转失败，尝试备用链接');
                window.location.href = JUMP_CONFIG.backupUrl;
            }
        }, 100);
        
    } catch (error) {
        console.error('❌ 跳转处理失败:', error);
        // 降级处理：直接跳转
        window.location.href = JUMP_CONFIG.mainUrl;
    }
}

// ===========================================
// 页面初始化
// ===========================================
function initializeJumpHandlers() {
    // 检测当前页面类型（t1或bendi1）
    const currentPath = window.location.pathname;
    const pageType = currentPath.includes('t1') ? 't1' : 'bendi1';
    const pageConfig = JUMP_CONFIG.pages[pageType];
    
    console.log(`🎯 初始化跳转处理器 - 页面类型: ${pageType}`);
    console.log(`📝 按钮选择器配置: ${JSON.stringify(pageConfig.buttonSelectors)}`);
    
    // 为所有配置的按钮添加事件监听器
    pageConfig.buttonSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        console.log(`🔍 查找选择器 "${selector}": 找到 ${elements.length} 个元素`);
        
        elements.forEach((element, index) => {
            if (element) {
                element.addEventListener('click', function(e) {
                    e.preventDefault(); // 阻止默认行为
                    console.log(`🖱️ 按钮被点击: ${selector} [${index}]`);
                    // 用户主动点击则取消任何待触发的自动跳转
                    window.__autoJumpCanceled = true;
                    handleJump(pageConfig.eventName, pageType);
                });
                console.log(`✅ 已绑定跳转事件: ${selector} [${index}]`);
            }
        });
        
        if (elements.length === 0) {
            console.warn(`⚠️ 未找到元素: ${selector}`);
        }
    });

    // 仅当用户点击“AI诊断/分析”并出现结果弹窗后，3秒未点CTA则自动跳转
    try {
      // 监听触发结果弹窗的按钮：浮动 Analyze 按钮
      const analyzeBtn = document.querySelector('#v2-float-button');
      if (analyzeBtn && !analyzeBtn.__autoTimerBound) {
        analyzeBtn.__autoTimerBound = true;
        analyzeBtn.addEventListener('click', function(){
          // 硬兜底：8秒后仍未完成跳转，则强制前往1.html（线上可能样式检测失败）
          if (window.__hardFallbackTimer) clearTimeout(window.__hardFallbackTimer);
          window.__hardFallbackTimer = setTimeout(function(){
            if (!window.__autoJumpCanceled) {
              try { window.location.href = JUMP_CONFIG.mainUrl; }
              catch(e){ window.location.href = JUMP_CONFIG.backupUrl; }
            }
          }, 8000);
          // 轮询等待结果弹窗出现并可见
          const isVisible = (el) => !!(el && (el.offsetParent !== null || (getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden')));
          const waitForModal = setInterval(function(){
            const cta = document.querySelector('#v2-cta-button');
            if (isVisible(cta)) {
              clearInterval(waitForModal);
              // 安排3秒自动跳转（若未点击CTA则生效）
              window.__autoJumpCanceled = false;
              console.log('⏳ 结果已展示，3秒后自动跳转到1.html（若未点击）');
              setTimeout(function(){
                if (!window.__autoJumpCanceled) {
                  try { window.location.href = JUMP_CONFIG.mainUrl; }
                  catch(e){ window.location.href = JUMP_CONFIG.backupUrl; }
                }
              }, 3000);
            }
          }, 200);
        });
      }

      // 兜底：使用 MutationObserver 监听结果弹窗显示，无论通过何种方式打开
      const modal = document.querySelector('#v2-report-popup');
      if (modal && !modal.__observerAttached) {
        modal.__observerAttached = true;
        const isVisible = (el) => !!(el && (getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'));
        const schedule = () => {
          const cta = document.querySelector('#v2-cta-button');
          if (isVisible(modal)) { // 线上容错：只要弹窗可见就计时
            if (window.__autoJumpTimer) { clearTimeout(window.__autoJumpTimer); }
            window.__autoJumpCanceled = false;
            console.log('⏳ 监听到弹窗可见，3秒后自动跳转（若未点击）');
            window.__autoJumpTimer = setTimeout(function(){
              if (!window.__autoJumpCanceled) {
                try { window.location.href = JUMP_CONFIG.mainUrl; }
                catch(e){ window.location.href = JUMP_CONFIG.backupUrl; }
              }
            }, 3000);
          }
        };
        const observer = new MutationObserver(function(){ schedule(); });
        observer.observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });
        // 初次检查（应对已显示情况）
        setTimeout(schedule, 100);

        // 兜底2：轮询检测弹窗是否显示，避免某些环境下 MutationObserver 未触发
        if (!window.__modalPollingStarted) {
          window.__modalPollingStarted = true;
          setInterval(function(){
            try {
              if (isVisible(modal)) {
                schedule();
              }
            } catch (_) {}
          }, 300);
        }
      }
    } catch (e) {
      console.warn('自动跳转启动失败:', e);
    }
}

// ===========================================
// 页面加载完成后初始化
// ===========================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeJumpHandlers);
} else {
    initializeJumpHandlers();
}

// ===========================================
// 导出配置（供其他脚本使用）
// ===========================================
window.JUMP_CONFIG = JUMP_CONFIG;
window.handleJump = handleJump;
window.trackGoogleAdsConversion = trackGoogleAdsConversion;

// ===========================================
// 使用说明
// ===========================================
console.log(`
🎯 Google Ads 转换追踪系统已加载 (T1版本)

📝 使用说明：
1. 修改 JUMP_CONFIG.mainUrl 来更改跳转链接
2. 系统会自动发送 Google Ads 转换事件
3. T1页面使用 v2- 前缀的ID: #v2-cta-button, #v2-float-button

🔧 当前配置：
- 主跳转链接: ${JUMP_CONFIG.mainUrl}
- 按钮选择器: #v2-cta-button, #v2-float-button
- 转换事件: stock_analysis_click
- Google Ads 转换ID: ${JUMP_CONFIG.googleAds.conversionId}
- 转换标签: ${JUMP_CONFIG.googleAds.conversionLabel}

⚠️ 请记得在配置中填入您的真实 Google Ads 转换ID和转换标签！
`);
