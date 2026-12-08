import React, { useEffect, useState } from 'react';
import { getRecipes, createOrUpdateRecipe, deleteRecipe, getProducts, getIngredients } from '../services/api';
import { useLanguage } from '../LanguageContext';

const RecipeManager = () => {
    const { t } = useLanguage();
    const [recipes, setRecipes] = useState([]);
    const [products, setProducts] = useState([]);
    const [availableIngredients, setAvailableIngredients] = useState([]);
    
    // Form state
    const [productId, setProductId] = useState('');
    const [instructions, setInstructions] = useState('');
    const [recipeIngredients, setRecipeIngredients] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [recData, prodData, ingData] = await Promise.all([
                getRecipes(),
                getProducts(),
                getIngredients()
            ]);
            setRecipes(recData);
            setProducts(prodData);
            setAvailableIngredients(ingData);
        } catch (error) {
            console.error("Error loading recipe data", error);
        }
    };

    const handleAddIngredientRow = () => {
        setRecipeIngredients([...recipeIngredients, { ingredientId: '', requiredQuantity: '' }]);
    };

    const handleIngredientChange = (index, field, value) => {
        const updated = [...recipeIngredients];
        updated[index][field] = value;
        setRecipeIngredients(updated);
    };

    const handleRemoveIngredientRow = (index) => {
        const updated = recipeIngredients.filter((_, i) => i !== index);
        setRecipeIngredients(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submissionData = {
                productId: productId,
                instructions: instructions,
                ingredients: recipeIngredients.filter(ri => ri.ingredientId !== '' && ri.requiredQuantity)
            };
            
            await createOrUpdateRecipe(submissionData);
            
            // reset form
            setProductId('');
            setInstructions('');
            setRecipeIngredients([]);
            loadData();
        } catch (error) {
            console.error("Error saving recipe", error);
        }
    };

    const handleEdit = (recipe) => {
        setProductId(recipe.product.id);
        setInstructions(recipe.instructions || '');
        if (recipe.recipeIngredients) {
            setRecipeIngredients(recipe.recipeIngredients.map(ri => ({
                ingredientId: ri.ingredient.id,
                requiredQuantity: ri.requiredQuantity
            })));
        } else {
            setRecipeIngredients([]);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteRecipe(id);
            loadData();
        } catch (error) {
            console.error("Error deleting recipe", error);
        }
    };

    const userRole = localStorage.getItem('adminRole');
    const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

    return (
        <div style={{animation: 'fadeIn 0.5s ease'}}>
            <div style={{ marginBottom: '2rem' }}>
                <h2>{t('rec_title')}</h2>
                <p style={{ color: 'var(--text-secondary)' }}>{t('rec_desc')}</p>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: isAdmin ? '1fr 2fr' : '1fr' }}>
                {isAdmin && (
                    <div className="glass-panel">
                        <h3 style={{ marginBottom: '1.5rem' }}>{productId ? t('rec_edit') : t('rec_add')}</h3>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t('rec_prod')}</label>
                                <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
                                    <option value="">-- {t('pos_catalog')} --</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t('rec_inst')}</label>
                                <textarea 
                                    value={instructions} 
                                    onChange={(e) => setInstructions(e.target.value)}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--input-border)', background: 'var(--input-bg)', color: 'var(--text-primary)', minHeight: '100px', fontFamily: 'inherit' }}
                                    required
                                />
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{t('rec_ing')}</label>
                                {recipeIngredients.map((ri, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <select 
                                            value={ri.ingredientId} 
                                            onChange={(e) => handleIngredientChange(index, 'ingredientId', e.target.value)}
                                            style={{ flex: 2, marginBottom: 0 }}
                                            required
                                        >
                                            <option value="">-- {t('ing_name')} --</option>
                                            {availableIngredients.map(ing => (
                                                <option key={ing.id} value={ing.id}>{ing.name} ({ing.unitOfMeasure})</option>
                                            ))}
                                        </select>
                                        <input 
                                            type="number" 
                                            step="0.01"
                                            placeholder="Qty" 
                                            value={ri.requiredQuantity} 
                                            onChange={(e) => handleIngredientChange(index, 'requiredQuantity', e.target.value)}
                                            style={{ flex: 1, marginBottom: 0 }}
                                            required
                                        />
                                        <button type="button" className="danger" style={{ padding: '0 0.5rem' }} onClick={() => handleRemoveIngredientRow(index)}>X</button>
                                    </div>
                                ))}
                                <button type="button" onClick={handleAddIngredientRow} style={{ width: '100%', background: 'transparent', border: '1px dashed var(--accent-color)', color: 'var(--accent-color)', padding: '0.5rem' }}>
                                    + {t('ing_add')}
                                </button>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" style={{ flex: 1 }}>{t('rec_save')}</button>
                                {productId && (
                                    <button type="button" className="danger" onClick={() => {
                                        setProductId('');
                                        setInstructions('');
                                        setRecipeIngredients([]);
                                    }}>{t('rec_cancel')}</button>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                <div className="glass-panel">
                    <h3 style={{ marginBottom: '1.5rem' }}>{t('rec_list')}</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>{t('rec_prod')}</th>
                                    <th>{t('rec_ing')}</th>
                                    {isAdmin && <th>{t('adm_actions')}</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {recipes.map(rec => (
                                    <tr key={rec.id}>
                                        <td>#{rec.id}</td>
                                        <td style={{ fontWeight: '600', color: 'var(--accent-color)' }}>
                                            {rec.product ? rec.product.name : 'Unknown'}
                                        </td>
                                        <td>
                                            <ul style={{ paddingLeft: '1.2rem', margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                                {rec.recipeIngredients && rec.recipeIngredients.map(ri => (
                                                    <li key={ri.id}>
                                                        {ri.requiredQuantity} {ri.ingredient?.unitOfMeasure} of {ri.ingredient?.name}
                                                    </li>
                                                ))}
                                            </ul>
                                        </td>
                                        {isAdmin && (
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button type="button" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEdit(rec)}>{t('adm_btn_edit')}</button>
                                                    <button type="button" className="danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleDelete(rec.id)}>{t('adm_btn_delete')}</button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {recipes.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? 4 : 3} style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>{t('rec_no_found')}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecipeManager;
