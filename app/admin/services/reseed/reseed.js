// 字段 辅种站点名字 site
update_render_callable.push(
    function () {
        // 辅种站点：全选｜取消全选｜反选
        layui.util.on('lay-on', {
            // 全选|取消全选
            select_all: function () {
                let $ = layui.$;
                let elem = $('#select_all');
                let isCheckedAll = elem.attr('checked');
                if (isCheckedAll) {
                    elem.removeAttr('checked').text('全选');
                } else {
                    elem.attr('checked', true).text('取消全选');
                }
                $('#sites input[type="checkbox"]').prop('checked', !isCheckedAll);
                form.render();
            },
            // 反选
            select_invert: function () {
                let $ = layui.$;
                $('#sites input[type="checkbox"]').each(function () {
                    $(this).prop('checked', !$(this).prop('checked'));
                });
                form.render();
            }
        });

        layui.use(["jquery", "xmSelect", "popup", "laytpl"], function () {
            let laytpl = layui.laytpl;
            // 辅种站点
            layui.$.ajax({
                url: "/admin/site/select?format=select&limit=1000&field=site&disabled=0&simple=1",
                dataType: "json",
                success: function (res) {
                    let getTpl = document.getElementById('sites_tpl').innerHTML; // 获取模板字符
                    let elemView = document.getElementById('sites'); // 视图对象
                    // 渲染并输出结果
                    laytpl(getTpl).render(res.data, function (str) {
                        elemView.innerHTML = str;
                        let value = layui.$("#parameter").attr("value");
                        if (value) {
                            let parameter = JSON.parse(value);
                            if (parameter['sites']) {
                                layui.each(parameter['sites'], function (key, value) {
                                    init_element_attr_value('*[name="parameter[sites][' + key + ']"]', value);
                                });
                            }
                        }
                        form.render();
                    });
                    if (res.code) {
                        layui.popup.failure(res.msg);
                    }
                }
            });

            // 辅种下载器
            layui.$.ajax({
                url: "/admin/client/select?format=select&enabled=1&limit=1000",
                dataType: "json",
                success: function (res) {
                    const original = JSON.stringify(res.data);
                    const result = res.data;
                    let getTpl = document.getElementById('clients_tpl').innerHTML; // 获取模板字符
                    let elemView = document.getElementById('clients'); // 视图对象
                    // 渲染并输出结果
                    laytpl(getTpl).render(result, function (str) {
                        elemView.innerHTML = str;
                        let value = layui.$("#parameter").attr("value");
                        if (value) {
                            let parameter = JSON.parse(value);
                            if (parameter['clients']) {
                                layui.each(parameter['clients'], function (key, value) {
                                    init_element_attr_value('*[name="parameter[clients][' + key + ']"]', value);
                                });
                            }

                            // 渲染通知渠道
                            if (parameter['notify_channel']) {
                                $('input[name="parameter[notify_channel]').each(function () {
                                    $(this).prop('checked', $(this).val() === parameter['notify_channel']);
                                });
                            }

                            // 渲染标记规则
                            if (parameter['marker']) {
                                $('input[name="parameter[marker]').each(function () {
                                    $(this).prop('checked', $(this).val() === parameter['marker']);
                                });
                            }

                            // 自动校验
                            $('#auto_check').attr("checked", Boolean(parameter['auto_check']));
                        }
                        form.render();
                    });

                    // 主辅分离，统一辅种到此下载器
                    laytpl(document.getElementById('master_tpl').innerHTML).render(result, function (str) {
                        document.getElementById('master').innerHTML = str;
                        let value = layui.$("#parameter").attr("value");
                        if (value) {
                            let parameter = JSON.parse(value);
                            if (parameter['master']) {
                                $('input[name="parameter[master]').each(function () {
                                    $(this).prop('checked', $(this).val() === parameter['master']);
                                });
                            }
                        }
                        form.render();
                        initQbMarking(form);
                    });

                    if (res.code) {
                        layui.popup.failure(res.msg);
                    }
                }
            });

            // 路径过滤器
            layui.$.ajax({
                url: "/admin/folder/select?format=select&limit=1000",
                dataType: "json",
                success: function (res) {
                    let value = layui.$("#parameter").attr("value");
                    let parameter = value ? JSON.parse(value) : {};
                    let path_filter = parameter['path_filter'] || null;
                    let initPathFilterValue = path_filter ? path_filter.split(",") : [];
                    layui.xmSelect.render({
                        el: "#path_filter",
                        name: "parameter[path_filter]",
                        initValue: initPathFilterValue,
                        filterable: true,
                        tips: '请选择排除目录',
                        data: res.data,
                        //model: {"icon": "hidden", "label": {"type": "text"}},
                    });

                    if (res.code) {
                        layui.popup.failure(res.msg);
                    }
                }
            });
        });
    }
);


function initQbMarking(form) {
    const $ = layui.$;
    const saved = JSON.parse($('#parameter').attr('value') || '{}');
    let requestNo = 0;
    let currentId = 0;
    function sync() {
        const enabled = currentId > 0 && $('#qb_custom').prop('checked');
        $('#qb_client_id').val(enabled ? currentId : 0);
        $('#qb_controls :input').prop('disabled', !enabled);
        $('input[name="parameter[marker]"]').closest('.layui-form-item').toggle(!enabled);
        form.render();
    }
    function refresh() {
        const ids = $('#clients input:checked').map(function () {
            return Number(this.name.match(/\[(\d+)\]$/)[1]);
        }).get();
        const serial = ++requestNo;
        currentId = 0;
        $('#qb_marking').addClass('layui-hide');
        sync();
        if (ids.length !== 1 || $('#master input:checked').val()) {
            $('#qb_marking_hint').text('自定义 qB 分类/标签仅支持一个下载器，且不启用主辅分离。');
            return;
        }
        $('#qb_marking_hint').text('正在读取 qB 分类和标签…');
        $.getJSON('/admin/client/qbOptions', {id: ids[0]}).done(function (res) {
            if (serial !== requestNo) return;
            if (res.code || !res.data.qb) {
                $('#qb_marking_hint').text(res.code ? res.msg : '');
                return;
            }
            currentId = ids[0];
            const existing = Number(saved.qb_client_id) === currentId;
            $('#qb_custom').prop('checked', existing || !crontab_id);
            const category = existing ? saved.qb_category : '';
            const selectedTags = existing
                ? (Array.isArray(saved.qb_tags) ? saved.qb_tags : [])
                : ['IYUU自动辅种'];
            const select = $('#qb_category').empty();
            $('<option>').val('').text('不设置').appendTo(select);
            const safeCategories = new Set();
            res.data.categories.forEach(function (c) {
                const safe = typeof c.savePath === 'string' && c.savePath === '';
                const suffix = safe ? '' : typeof c.savePath === 'string'
                    ? '（该分类包含保存路径，不可用于辅种）'
                    : '（分类路径无法确认，不可用于辅种）';
                $('<option>').val(c.name).text(c.name + suffix)
                    .prop('disabled', !safe).appendTo(select);
                if (safe) safeCategories.add(c.name);
            });
            const categoryRejected = category !== '' && !safeCategories.has(category);
            select.val(categoryRejected ? '' : category);
            const tagBox = $('#qb_tags').empty();
            const tags = [...new Set([...res.data.tags, 'IYUU自动辅种', ...selectedTags])];
            tags.forEach(function (tag) {
                const missing = !res.data.tags.includes(tag) && tag !== 'IYUU自动辅种';
                $('<input type="checkbox">')
                    .attr('name', 'parameter[qb_tags][]')
                    .attr('title', tag + (missing ? '（已不存在，将跳过）' : ''))
                    .attr('lay-skin', 'tag').val(tag)
                    .prop('checked', selectedTags.includes(tag)).appendTo(tagBox);
            });
            $('#qb_marking_hint').text(categoryRejected
                ? '原分类已不存在或含保存路径，当前已选择“不设置”，请核对后保存。' : '');
            $('#qb_marking').removeClass('layui-hide');
            sync();
        }).fail(function () {
            if (serial === requestNo) $('#qb_marking_hint').text('分类/标签读取失败，未启用自定义标记。');
        });
    }
    form.on('checkbox(qb_clients)', refresh);
    form.on('radio(qb_master)', refresh);
    form.on('checkbox(qb_custom)', sync);
    refresh();
}
